# Photo Prep

Photo Prep prepares a batch of JPEG, PNG, or WebP images for the web. It creates responsive WebP or JPEG variants, compares each one with its original, and downloads the output as a ZIP with a JSON manifest. Processing runs in the browser on your device.

## Preview

![With a 200 KB size limit, Photo Prep turns the 1.82 MB stone path sample into a 197 KB WebP; the divider is dragged to compare both, the HTML is copied and the ZIP is downloaded](docs/photo-prep.gif)

Try the [stone path sample](samples/stone-path.jpg), an AI-generated image made in Canva. At 1200 px and WebP quality 82%, Photo Prep reduces it from 1.82 MB to 254.08 KB, a reduction of 86.05%.

## Use it

[Open Photo Prep in your browser](https://mohammadabulebda00.github.io/photo-prep/). Select **Try sample image** to process the bundled stone path without choosing a local file. The hosted sample is fetched from the project site. Your own images are processed on your device.

1. Extract the project ZIP and open `index.html` in a recent Chrome, Edge, Firefox, or Safari.
2. Choose images or a folder, drop images or whole folders on the upload area, or paste an image with `Ctrl+V`. The first batch runs with the selected widths and quality. Several images are prepared at once, and **Cancel** stops the batch and keeps the ones already done.
3. Drag the divider to compare the two images. Pick a preview width to see the combined size at that width. For a smaller original, the largest suitable output is used without upscaling.
4. Change the settings and choose **Prepare images** to run the same input again. Download the ZIP for all generated widths and `manifest.json`.
5. **Copy HTML** gives a ready `<img srcset>` tag for the image on screen.

Choose **WebP** or **JPEG**. To meet an upload limit, set **Max file size (KB)**: each file gets the best quality that fits, up to the quality you chose. Your settings are remembered in the browser.

The source files stay where they were. The app creates new WebP files. It has no account, server, installation step, analytics, or remote runtime dependencies. A browser that lacks folder selection can still use the image picker. Widths never exceed the source width, and the app skips individual files it cannot process.

## الاستخدام بالعربية

فك الضغط وافتح `index.html` بالمتصفح. اختر صورًا أو مجلدًا، واضبط المقاسات والجودة. حرّك الفاصل لمقارنة الأصل بنسخة WebP، ثم نزّل ملف ZIP. بتقدر تغيّر اللغة من أعلى الواجهة. الصور تُعالَج على جهازك.

## Develop

The app uses browser APIs and plain HTML, CSS, and JavaScript. Open `index.html` directly, or run a local server from the repository root.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Then open `127.0.0.1:8000` in your browser. No dependency install or build step is needed. The code is split by responsibility.

| File | Purpose |
| --- | --- |
| [index.html](index.html) and [style.css](style.css) | Interface markup and responsive layout |
| [app.js](app.js) | Image processing, comparisons, exports, and interface state |
| [languages.js](languages.js) | Interface translations and language labels |
| [zip.js](zip.js) | Dependency-free ZIP export |
| [fonts](fonts) | Local IBM Plex fonts and their license |

For bug reports and changes, see [CONTRIBUTING.md](CONTRIBUTING.md). See [SECURITY.md](SECURITY.md) for private security reporting.

## Hosting

Any static host can serve these files. To enable the optional GitHub star suggestion, set the `github-repository` meta tag in `index.html` to the actual repository URL on `github.com`. The suggestion appears once per browser storage after a successfully prepared download and can be dismissed. Leave the value blank to hide it.

Project code is under the [MIT license](LICENSE). The bundled font files use the [SIL Open Font License](fonts/OFL.txt).

### Offline AVIF and presets

AVIF export uses a bundled single-thread WebAssembly encoder from @jsquash/avif (Apache 2.0).
Run `npm ci` and `npm run build` to rebuild avif-worker.js. No install is needed for offline use.
Presets choose widths, quality and target size. The memory estimate covers concurrent source
pixels only. Unknown dimensions use a conservative 64 MP estimate and a single processing slot.
Cancelled runs label partial results. A new run clears the previous download.
