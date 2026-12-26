import json
import os
import tempfile
import unittest
import zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
SAMPLE = ROOT / "samples" / "stone-path.jpg"


class BrowserTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pw = sync_playwright().start()
        cls.browser = cls.pw.chromium.launch(channel=os.getenv("BROWSER_CHANNEL", "chrome"))

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.pw.stop()

    def setUp(self):
        self.page = self.browser.new_page(viewport={"width": 390, "height": 844}, offline=True)
        self.addCleanup(self.page.context.close)
        self.errors = []
        self.page.on("pageerror", lambda e: self.errors.append(str(e)))
        self.page.on("console", lambda msg: print(msg.text) if msg.type == "error" else None)
        self.page.goto((ROOT / "index.html").as_uri() + "?lang=ar")

    def tearDown(self):
        self.assertEqual(self.errors, [])

    def test_formats(self):
        p = self.page
        for fmt in ["webp", "jpeg", "avif"]:
            p.select_option("#format", fmt)
            p.set_input_files("#files", SAMPLE)
            p.locator("#cancel").wait_for(state="hidden")
            self.assertTrue(p.is_enabled("#download"), p.inner_text("#status"))
            self.assertTrue(p.evaluate("async () => {await $('afterImage').decode(); return $('afterImage').naturalWidth > 0}"))
            with tempfile.TemporaryDirectory() as tmp, p.expect_download() as event:
                p.click("#download")
                download = event.value
                dest = Path(tmp) / "result.zip"
                download.save_as(dest)
                with zipfile.ZipFile(dest) as z:
                    self.assertIsNone(z.testzip())
                    manifest = json.loads(z.read("manifest.json"))
                    for entry in manifest[0][fmt]:
                        data = z.read(entry["name"])
                        self.assertEqual(len(data), entry["bytes"])
                        self.assertIn(data[:2], [b"RI", bytes([255, 216]), bytes(2)])
                        if fmt == "avif":
                            self.assertEqual(data[4:12], b"ftypavif")
            if p.is_visible("#closeStar"):
                p.click("#closeStar")

    def test_stale_cancel_and_layout(self):
        p = self.page
        p.select_option("#preset", "email")
        self.assertEqual(p.input_value("#format"), "jpeg")
        p.set_input_files("#files", SAMPLE)
        p.locator("#cancel").wait_for(state="hidden")
        self.assertTrue(p.is_enabled("#download"))
        p.set_input_files("#files", {"name": "bad.jpg", "mimeType": "image/jpeg", "buffer": b"bad"})
        p.locator("#cancel").wait_for(state="hidden")
        self.assertTrue(p.is_disabled("#download"))
        p.set_input_files("#files", SAMPLE)
        p.locator("#cancel").wait_for(state="hidden")
        p.evaluate("() => {inputFiles = Array(10).fill(inputFiles[0]); run(); $('cancel').click()}")
        p.locator("#cancel").wait_for(state="hidden")
        self.assertTrue(p.evaluate("notice.key === 'cancelled'"))
        self.assertTrue(p.is_disabled("#download"))
        for language in ["ar", "en"]:
            p.select_option("#language", language)
            for width in [320, 390, 768, 1440]:
                p.set_viewport_size({"width": width, "height": 844})
                self.assertTrue(p.evaluate("document.documentElement.scrollWidth <= innerWidth"), (language, width))
