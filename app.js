const $ = (id) => document.getElementById(id);
const supported = /\.(jpe?g|png|webp|avif)$/i;
const requestedWidths = [...document.querySelectorAll('[name=width]')];
const comparisonImages = ['beforeImage', 'afterImage'].map((id) => {
  const image = document.createElement('img');
  image.id = id;
  image.alt = '';
  return image;
});
$('viewer').prepend(...comparisonImages);
const urlByBlob = new WeakMap();
const temporaryUrls = new Set();
let language = 'ar';
let inputFiles = [];
let inputBatch = 'custom';
let rows = [];
let selected = 0;
let targetWidth = 1200;
let batch = '';
let busy = false;
let loadingSample = false;
let downloading = false;
let notice = null;
let starPromptShown = false;
let cancelled = false;
let outputFormat = 'webp'; // the format of the batch on screen
const formats = { avif: { name: 'AVIF', type: 'image/avif', extension: 'avif' }, webp: { name: 'WebP', type: 'image/webp', extension: 'webp' }, jpeg: { name: 'JPEG', type: 'image/jpeg', extension: 'jpg' } };

const t = (key) => translations[language][key] ?? translations.en[key];
const number = (value) => new Intl.NumberFormat(language, { numberingSystem: 'latn', maximumFractionDigits: 2 }).format(value);
const size = (bytes) => bytes >= 1e6 ? `${number(bytes / 1e6)} MB` : `${number(bytes / 1e3)} KB`;
const saving = (before, after) => before ? `\u200e${number((before - after) / before * 100)}%` : '—';
const isolate = (text) => `\u2068${text}\u2069`;

function objectUrl(blob) {
  if (!urlByBlob.has(blob)) {
    const url = URL.createObjectURL(blob);
    urlByBlob.set(blob, url);
    temporaryUrls.add(blob);
  }
  return urlByBlob.get(blob);
}

function releaseImages() {
  for (const blob of temporaryUrls) {
    URL.revokeObjectURL(urlByBlob.get(blob));
    urlByBlob.delete(blob);
  }
  temporaryUrls.clear();
}

function changeLanguage(code) {
  language = Object.hasOwn(translations, code) ? code : 'en';
  document.documentElement.lang = language;
  document.documentElement.dir = ['ar', 'fa', 'he', 'ur'].includes(language) ? 'rtl' : 'ltr';
  $('language').value = language;
  $('language').setAttribute('aria-label', t('language'));
  $('thumbs').setAttribute('aria-label', t('images'));
  document.querySelectorAll('[data-t]').forEach((element) => {
    element.textContent = t(element.dataset.t);
  });
  render();
}

function setNotice(key, detail = '') {
  notice = key ? { key, detail } : null;
  $('status').textContent = notice ? t(notice.key) + (detail ? ` · ${detail}` : '') : '';
}

function setControls() {
  const blocked = busy || downloading || loadingSample;
  $('run').disabled = blocked || !inputFiles.length;
  $('options').disabled = blocked;
  $('pick').disabled = blocked;
  $('folder').disabled = blocked;
  $('trySample').disabled = blocked;
  $('demoButton').disabled = blocked;
  $('download').disabled = blocked || !rows.length;
  $('cancel').hidden = !busy;
}

// The translations name WebP; show the chosen format in its place.
function showFormatNames() {
  const chosen = formats[$('format').value].name;
  document.querySelector('[data-t="quality"]').textContent = t('quality').replace('WebP', chosen);
  const shown = formats[outputFormat].name;
  $('formatLabel').textContent = shown;
  $('formatHead').textContent = shown;
  $('split').setAttribute('aria-label', t('split').replace('WebP', shown));
}

function versionFor(row) {
  return row.versions.findLast((version) => version.width <= targetWidth) ?? row.versions[0];
}

function render() {
  setControls();
  showFormatNames();
  if (notice) setNotice(notice.key, notice.detail);
  $('batchName').textContent = batch ? `${t(batch)} · ${number(rows.length)}` : '';
  $('report').hidden = !rows.length;
  $('empty').hidden = Boolean(rows.length);
  if (!rows.length) return;

  const widths = [...new Set(rows.flatMap((row) => row.versions.map((version) => version.width)))].sort((a, b) => a - b);
  if (!widths.includes(targetWidth)) targetWidth = widths.at(-1);
  $('variant').replaceChildren(...widths.map((width) => new Option(`${number(width)} px`, width)));
  $('variant').value = targetWidth;
  const totals = rows.reduce(([original, output], row) => [original + row.bytes, output + versionFor(row).bytes], [0, 0]);
  $('totalBefore').textContent = isolate(size(totals[0]));
  $('totalAfter').textContent = isolate(size(totals[1]));
  $('totalSaving').textContent = isolate(saving(...totals));

  $('rows').replaceChildren(...rows.map((row) => {
    const tableRow = document.createElement('tr');
    const version = versionFor(row);
    for (const value of [row.name, size(row.bytes), size(version.bytes), saving(row.bytes, version.bytes)]) {
      const cell = tableRow.insertCell();
      const label = document.createElement('bdi');
      label.textContent = value;
      cell.append(label);
    }
    return tableRow;
  }));

  if ($('thumbs').dataset.batch !== String(batchRevision)) {
    $('thumbs').dataset.batch = batchRevision;
    $('thumbs').replaceChildren(...rows.map((row, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', row.name);
      const thumbnail = document.createElement('img');
      thumbnail.alt = '';
      thumbnail.loading = 'lazy';
      const rendition = row.versions[0];
      thumbnail.src = rendition.url ?? objectUrl(rendition.blob);
      button.append(thumbnail);
      button.addEventListener('click', () => {
        selected = index;
        showImage();
      });
      return button;
    }));
  }
  showImage();
}

function showImage() {
  const row = rows[selected];
  const version = versionFor(row);
  const original = $('beforeImage');
  const optimized = $('afterImage');
  original.src = row.url ?? objectUrl(row.file);
  optimized.src = version.url ?? objectUrl(version.blob);
  original.alt = `${t('before')} · ${row.name}`;
  optimized.alt = `${t('after')} · ${row.name}`;
  $('filename').textContent = row.name;
  $('fileBefore').textContent = `${size(row.bytes)} · ${row.width} × ${row.height}`;
  $('fileAfter').textContent = `${size(version.bytes)} · ${version.width} × ${version.height}`;
  [...$('thumbs').children].forEach((button, index) => button.setAttribute('aria-pressed', index === selected));
}

let encoder;
let rejectEncoding;
let loadEncoder;

async function avif(canvas, quality) {
  if (!loadEncoder) {
    loadEncoder = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.onload = resolve;
      script.onerror = reject;
      script.src = 'avif-worker.js';
      document.head.append(script);
    });
  }
  await loadEncoder;
  if (cancelled) throw new Error('Cancelled');
  if (!encoder) {
    const url = URL.createObjectURL(new Blob([window.avifWorkerSource], { type: 'text/javascript' }));
    try { encoder = new Worker(url); } finally { URL.revokeObjectURL(url); }
  }
  const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => {
    rejectEncoding = reject;
    encoder.onmessage = ({ data }) => data ? resolve(new Blob([data], { type: 'image/avif' })) : reject(new Error('AVIF'));
    encoder.onerror = reject;
    encoder.postMessage({ pixels, quality }, [pixels.data.buffer]);
  });
}

function closeEncoder() {
  encoder?.terminate();
  encoder = null;
  rejectEncoding?.(new Error('Stopped'));
  rejectEncoding = null;
}

function encode(canvas, type, quality) {
  if (cancelled) throw new Error('Cancelled');
  if (type === 'image/avif') return avif(canvas, quality);
  return new Promise((resolve, reject) => canvas.toBlob((blob) => {
    if (blob && blob.type === type) resolve(blob);
    else reject(new Error(`${type} encoding unavailable`));
  }, type, quality / 100));
}

// The best quality, up to the chosen one, that fits the size limit. The smallest try wins when none fits.
async function encodeWithin(canvas, type, quality, limit) {
  let best = await encode(canvas, type, quality);
  if (!limit || best.size <= limit) return best;
  let low = 20;
  let high = quality - 1;
  let smallest = best;
  best = null;
  while (low <= high) {
    const middle = (low + high) >> 1;
    const blob = await encode(canvas, type, middle);
    if (blob.size < smallest.size) smallest = blob;
    if (blob.size <= limit) {
      best = blob;
      low = middle + 1;
    } else high = middle - 1;
  }
  return best ?? smallest;
}

// Inspect common headers before allocating decoded pixels. Unknown formats run alone.
async function pixelsIn(file) {
  const view = new DataView(await file.slice(0, 65536).arrayBuffer());
  if (view.byteLength < 30) return 0;
  if (view.getUint32(0) === 0x89504e47) return view.getUint32(16) * view.getUint32(20);
  if (view.getUint16(0) === 0xffd8) {
    for (let p = 2; p + 9 < view.byteLength && view.getUint8(p) === 255;) {
      const marker = view.getUint8(p + 1);
      if ([192, 193, 194, 195].includes(marker)) return view.getUint16(p + 5) * view.getUint16(p + 7);
      const length = view.getUint16(p + 2);
      if (length < 2 || marker === 218) break;
      p += length + 2;
    }
  }
  return 0;
}

async function prepareImage(file, widths, { quality, format, limit }, stem) {
  const { type, extension } = formats[format];
  const source = await createImageBitmap(file, { imageOrientation: 'from-image' });
  try {
    if (source.width * source.height > 64e6) throw new Error('Image exceeds 64 megapixels');
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    const versions = [];
    const effectiveWidths = [...new Set(widths.map((width) => Math.min(source.width, width)))];
    for (const width of effectiveWidths) {
      if (cancelled) throw new Error('Cancelled');
      const height = Math.max(1, Math.round(source.height * width / source.width));
      canvas.width = width;
      canvas.height = height;
      context.imageSmoothingQuality = 'high';
      if (format === 'jpeg') { // JPEG has no transparency; white instead of black
        context.fillStyle = '#fff';
        context.fillRect(0, 0, width, height);
      }
      context.drawImage(source, 0, 0, width, height);
      const blob = await encodeWithin(canvas, type, quality, limit);
      versions.push({ blob, name: `${stem}-${width}.${extension}`, bytes: blob.size, width, height });
    }
    return { file, name: file.name, bytes: file.size, width: source.width, height: source.height, versions };
  } finally {
    source.close();
  }
}

let batchRevision = 0;
function showBatch(nextRows, type, width) {
  releaseImages();
  rows = nextRows;
  batch = type;
  targetWidth = width;
  selected = 0;
  batchRevision += 1;
  $('split').value = 50;
  $('viewer').style.setProperty('--split', '50%');
  render();
}

async function run() {
  if (busy || downloading || loadingSample || !inputFiles.length) return;
  const widths = requestedWidths.filter((item) => item.checked).map((item) => Number(item.value));
  if (!widths.length) return setNotice('noWidths');
  const options = {
    quality: Number($('quality').value),
    format: $('format').value,
    limit: Math.max(0, Number($('maxSize').value) || 0) * 1000,
  };
  const errors = [];
  const names = new Set();
  const jobs = inputFiles.map((file) => {
    let stem = file.name.replace(/\.[^.]+$/, '').normalize('NFC').replace(/[<>:"/\\|?*\u0000-\u001f]/g, '-').trim().replace(/[. ]+$/, '').slice(0, 90) || 'image';
    const base = stem;
    let counter = 1;
    while (names.has(stem.toLowerCase())) stem = `${base}-${++counter}`;
    names.add(stem.toLowerCase());
    return { file, stem };
  });
  busy = true;
  cancelled = false;
  showBatch([], '', 0);
  $('thumbs').replaceChildren();
  $('rows').replaceChildren();
  comparisonImages.forEach((img) => img.removeAttribute('src'));
  setControls();
  const results = new Array(jobs.length);
  let next = 0;
  let done = 0;
  setNotice('processing', `0 / ${jobs.length}`);
  let largest = 1;
  for (const job of jobs) {
    if (cancelled) break;
    try { job.pixels = await pixelsIn(job.file); } catch { job.pixels = 0; }
    largest = Math.max(largest, job.pixels || 64e6);
  }
  const worker = async () => {
    while (next < jobs.length && !cancelled) {
      const index = next++;
      const { file, stem } = jobs[index];
      try {
        if (jobs[index].pixels > 64e6) throw new Error('Too large');
        results[index] = await prepareImage(file, widths, options, stem);
      } catch {
        if (!cancelled) errors.push(file.name);
      }
      setNotice('processing', `${++done} / ${jobs.length}`);
    }
  };
  const budget = navigator.deviceMemory <= 4 ? 12e6 : 24e6;
  const lanes = options.format === 'avif' ? 1 :
    Math.max(1, Math.min(3, jobs.length, (navigator.hardwareConcurrency || 2) >> 1, Math.floor(budget / largest)));
  $('memory').textContent = largest <= 64e6 ? t('memory') + ' · ' + size(largest * lanes * 4) : '';
  await Promise.all(Array.from({ length: lanes }, worker));
  closeEncoder();
  $('memory').textContent = '';
  const output = results.filter(Boolean);
  busy = false;
  if (output.length) {
    outputFormat = options.format;
    showBatch(output, inputBatch, widths.at(-1));
  }
  setControls();
  if (cancelled) setNotice('cancelled', isolate(output.length + ' / ' + jobs.length));
  else setNotice(errors.length ? 'failed' : 'finished', errors.map(isolate).join(', '));
}

function choose(files, type = 'custom') {
  if (busy || downloading || loadingSample || !files.length) return;
  inputBatch = type;
  inputFiles = [...files].filter((file) => supported.test(file.name));
  setControls();
  if (inputFiles.length) void run();
  else setNotice('noFiles');
}

async function trySample() {
  if (busy || downloading || loadingSample) return;
  if (!requestedWidths.some((item) => item.checked)) return setNotice('noWidths');
  loadingSample = true;
  setControls();
  setNotice('processing');
  let file;
  try {
    const response = await fetch('samples/stone-path.jpg', { mode: 'same-origin', redirect: 'error' });
    if (!response.ok) throw new Error('Sample image not available');
    file = new File([await response.blob()], 'stone-path.jpg', { type: 'image/jpeg' });
  } catch {
    setNotice('failed', 'stone-path.jpg');
  } finally {
    loadingSample = false;
    setControls();
  }
  if (file) choose([file], 'publicSample');
}

function manifest() {
  return rows.map((row) => ({
    original: { name: row.name, bytes: row.bytes, width: row.width, height: row.height },
    [outputFormat]: row.versions.map(({ name, bytes, width, height }) => ({ name, bytes, width, height })),
    srcset: row.versions.map(({ name, width }) => `${encodeURIComponent(name)} ${width}w`).join(', '),
  }));
}

function htmlSnippet(row) {
  const largest = row.versions.reduce((a, b) => (b.width > a.width ? b : a));
  const srcset = row.versions.map(({ name, width }) => `${encodeURIComponent(name)} ${width}w`).join(', ');
  return `<img src="${encodeURIComponent(largest.name)}" srcset="${srcset}" sizes="(max-width: ${largest.width}px) 100vw, ${largest.width}px" width="${largest.width}" height="${largest.height}" loading="lazy" alt="">`;
}

async function copyHtml() {
  if (!rows.length) return;
  try {
    await navigator.clipboard.writeText(htmlSnippet(rows[selected]));
    setNotice('copied');
  } catch {
    setNotice('failed', 'HTML');
  }
}

// Files dropped on the page, including everything inside dropped folders.
async function droppedFiles(transfer) {
  const entries = [...transfer.items].map((item) => item.webkitGetAsEntry?.()).filter(Boolean);
  const plain = [...transfer.files];
  if (!entries.some((entry) => entry.isDirectory)) return plain;
  const files = [];
  const walk = async (entry) => {
    if (entry.isFile) {
      files.push(await new Promise((resolve, reject) => entry.file(resolve, reject)));
      return;
    }
    const reader = entry.createReader();
    let batchEntries;
    do { // a folder is listed in chunks of 100
      batchEntries = await new Promise((resolve, reject) => reader.readEntries(resolve, reject));
      for (const child of batchEntries) await walk(child);
    } while (batchEntries.length);
  };
  for (const entry of entries) await walk(entry);
  return files;
}

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem('photo-prep-settings'));
    if (!saved) return;
    requestedWidths.forEach((item) => { item.checked = saved.widths.includes(Number(item.value)); });
    $('quality').value = saved.quality;
    $('qualityValue').textContent = `${$('quality').value}%`;
    $('format').value = formats[saved.format] ? saved.format : 'webp';
    $('maxSize').value = saved.maxSize || '';
  } catch {}
}

function saveSettings() {
  try {
    localStorage.setItem('photo-prep-settings', JSON.stringify({
      widths: requestedWidths.filter((item) => item.checked).map((item) => Number(item.value)),
      quality: Number($('quality').value),
      format: $('format').value,
      maxSize: Number($('maxSize').value) || 0,
    }));
  } catch {}
}

function showStarPrompt() {
  const url = document.querySelector('meta[name="github-repository"]').content.trim();
  if (starPromptShown || !/^https:\/\/github\.com\/[a-z\d-]+\/[a-z\d_.-]+\/?$/i.test(url)) return;
  if (url.split('/').filter(Boolean).at(-1).match(/^\.{1,2}$/)) return;
  try {
    if (localStorage.getItem('photo-prep-star-shown') === '1') return;
    localStorage.setItem('photo-prep-star-shown', '1');
  } catch {}
  starPromptShown = true;
  $('starLink').href = url;
  $('starPrompt').hidden = false;
}

async function download() {
  if (busy || downloading || !rows.length) return;
  downloading = true;
  setControls();
  setNotice('archiving');
  try {
    const batchManifest = manifest();
    const versions = rows.flatMap((row) => row.versions);
    const entries = [];
    for (const version of versions) {
      let blob = version.blob;
      if (!blob) {
        const data = version.url.match(/^data:image\/webp;base64,(.+)$/)?.[1];
        if (!data) throw new Error('Sample image missing');
        blob = new Blob([Uint8Array.from(atob(data), (char) => char.charCodeAt(0))], { type: 'image/webp' });
      }
      entries.push({ name: version.name, blob });
    }
    entries.push({ name: 'manifest.json', blob: new Blob([JSON.stringify(batchManifest, null, 2)], { type: 'application/json' }) });
    const url = URL.createObjectURL(await createZip(entries));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = batch === 'sample' ? 'photo-prep-layali-anza.zip' : 'photo-prep.zip';
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    setNotice(null);
    showStarPrompt();
  } catch {
    setNotice('failed', 'ZIP');
  } finally {
    downloading = false;
    setControls();
  }
}

function showDemo() {
  if (!window.photoPrepDemo || busy || downloading) return;
  outputFormat = 'webp';
  showBatch(window.photoPrepDemo, 'sample', 1200);
  setNotice(null);
}

$('language').replaceChildren(...Object.entries(translations).map(([code, { label }]) => new Option(label, code)));
loadSettings();
let preferred;
try { preferred = localStorage.getItem('photo-prep-language'); } catch {}
const browserLanguage = navigator.languages?.map((tag) => tag.split('-')[0]).find((code) => translations[code]);
const parameters = new URLSearchParams(location.search);
changeLanguage(parameters.get('lang') || preferred || browserLanguage || 'en');
$('language').addEventListener('change', (event) => {
  changeLanguage(event.target.value);
  try { localStorage.setItem('photo-prep-language', language); } catch {}
});
$('pick').addEventListener('click', () => $('files').click());
$('folder').addEventListener('click', () => $('folderFiles').click());
$('trySample').hidden = !['http:', 'https:'].includes(location.protocol);
$('trySample').addEventListener('click', trySample);
for (const id of ['files', 'folderFiles']) {
  $(id).addEventListener('change', (event) => {
    choose(event.target.files);
    event.target.value = '';
  });
}
for (const eventName of ['dragenter', 'dragover', 'dragleave', 'drop']) {
  $('drop').addEventListener(eventName, (event) => {
    event.preventDefault();
    $('drop').classList.toggle('active', eventName === 'dragenter' || eventName === 'dragover');
    if (eventName === 'drop') {
      droppedFiles(event.dataTransfer).then((files) => choose(files), () => setNotice('noFiles'));
    }
  });
}
// A file dropped beside the drop area must not navigate the page away from the finished batch.
for (const eventName of ['dragover', 'drop']) {
  window.addEventListener(eventName, (event) => event.preventDefault());
}
document.addEventListener('paste', (event) => {
  if (event.clipboardData.files.length) choose(event.clipboardData.files);
});
$('options').addEventListener('change', (event) => {
  if (event.target === $('preset')) {
    const presets = { web: [[480, 800, 1200], 'webp', 82, 250], email: [[800], 'jpeg', 75, 150],
      social: [[1200], 'jpeg', 88, 0] };
    const preset = presets[event.target.value];
    if (!preset) return;
    const [widths, format, quality, limit] = preset;
    requestedWidths.forEach((box) => { box.checked = widths.includes(Number(box.value)); });
    $('format').value = format;
    $('quality').value = quality;
    $('qualityValue').textContent = quality + '%';
    $('maxSize').value = limit || '';
  } else $('preset').value = 'custom';
  saveSettings();
  showFormatNames();
});
$('cancel').addEventListener('click', () => { cancelled = true; closeEncoder(); });
$('copyHtml').addEventListener('click', copyHtml);
$('quality').addEventListener('input', () => { $('qualityValue').textContent = `${$('quality').value}%`; });
$('run').addEventListener('click', run);
$('download').addEventListener('click', download);
$('split').addEventListener('input', () => $('viewer').style.setProperty('--split', `${$('split').value}%`));
$('variant').addEventListener('change', () => {
  targetWidth = Number($('variant').value);
  render();
  $('variant').focus();
});
$('demoButton').addEventListener('click', showDemo);
$('closeStar').addEventListener('click', () => {
  $('starPrompt').hidden = true;
  $('download').focus();
});
if (parameters.has('demo') || location.hash === '#demo') {
  const demoScript = document.createElement('script');
  demoScript.src = 'demo/data.js';
  demoScript.onload = () => {
    if (!window.photoPrepDemo?.length) return;
    $('demoButton').hidden = false;
    if (!inputFiles.length && !busy) showDemo();
  };
  document.head.append(demoScript);
}
