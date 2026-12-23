const $ = (id) => document.getElementById(id);
const supported = /\.(jpe?g|png|webp)$/i;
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
  $('split').setAttribute('aria-label', t('split'));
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
}

function versionFor(row) {
  return row.versions.findLast((version) => version.width <= targetWidth) ?? row.versions[0];
}

function render() {
  setControls();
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

async function prepareImage(file, widths, quality, stem) {
  const source = await createImageBitmap(file, { imageOrientation: 'from-image' });
  try {
    if (source.width * source.height > 64e6) throw new Error('Image exceeds 64 megapixels');
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    const versions = [];
    const effectiveWidths = [...new Set(widths.map((width) => Math.min(source.width, width)))];
    for (const width of effectiveWidths) {
      const height = Math.max(1, Math.round(source.height * width / source.width));
      canvas.width = width;
      canvas.height = height;
      context.imageSmoothingQuality = 'high';
      context.drawImage(source, 0, 0, width, height);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', quality / 100));
      if (!blob || blob.type !== 'image/webp') throw new Error('WebP encoding unavailable');
      versions.push({ blob, name: `${stem}-${width}.webp`, bytes: blob.size, width, height });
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
  const quality = Number($('quality').value);
  const output = [];
  const errors = [];
  const names = new Set();
  busy = true;
  setControls();
  for (const [index, file] of inputFiles.entries()) {
    setNotice('processing', `${index + 1} / ${inputFiles.length}`);
    let stem = file.name.replace(/\.[^.]+$/, '').normalize('NFC').replace(/[<>:"/\\|?*\u0000-\u001f]/g, '-').trim().replace(/[. ]+$/, '').slice(0, 90) || 'image';
    const base = stem;
    let counter = 1;
    while (names.has(stem.toLowerCase())) stem = `${base}-${++counter}`;
    names.add(stem.toLowerCase());
    try {
      output.push(await prepareImage(file, widths, quality, stem));
    } catch {
      errors.push(file.name);
    }
  }
  busy = false;
  if (output.length) showBatch(output, inputBatch, widths.at(-1));
  setControls();
  setNotice(errors.length ? 'failed' : 'finished', errors.map(isolate).join(', '));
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
    webp: row.versions.map(({ name, bytes, width, height }) => ({ name, bytes, width, height })),
    srcset: row.versions.map(({ name, width }) => `${encodeURIComponent(name)} ${width}w`).join(', '),
  }));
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
  showBatch(window.photoPrepDemo, 'sample', 1200);
  setNotice(null);
}

$('language').replaceChildren(...Object.entries(translations).map(([code, { label }]) => new Option(label, code)));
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
    if (eventName === 'drop') choose(event.dataTransfer.files);
  });
}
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
