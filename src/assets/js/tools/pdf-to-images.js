import {
  $,
  $$,
  attachDropzone,
  downloadBlob,
  escapeHtml,
  fileBaseName,
  formatBytes,
  loadPdfJs,
  loadPdfLib,
  parsePageRanges,
  setBusy,
  toast,
  zipBlobs,
} from '../ui.js';

const dropzone = $('[data-dropzone]');
const input = $('[data-file-input]');
const list = $('[data-file-list]');
const controls = $('[data-controls]');
const formatGroup = $('[data-format-group]');
const dpiGroup = $('[data-dpi-group]');
const pagesInput = $('[data-pages]');
const pagesHint = $('[data-pages-hint]');
const quality = $('[data-quality]');
const qualityValue = $('[data-quality-value]');
const convertBtn = $('[data-convert]');
const removeBtn = $('[data-remove]');
const statusEl = $('[data-status]');
const progress = $('[data-progress]');
const progressBar = $('[data-progress-bar]');
const errorEl = $('[data-error]');
const errorText = $('[data-error-text]');
const resultEl = $('[data-result]');

let pdf = null;
let format = 'png';
let dpi = 150;
let images = [];
let previewUrls = [];

function showError(message) {
  errorText.textContent = message;
  errorEl.hidden = false;
}
function clearError() {
  errorEl.hidden = true;
  errorText.textContent = '';
}
function revokePreviews() {
  previewUrls.forEach((url) => URL.revokeObjectURL(url));
  previewUrls = [];
}
function resetResult() {
  revokePreviews();
  images = [];
  resultEl.hidden = true;
  resultEl.innerHTML = '';
}

function renderFile() {
  if (!pdf) {
    list.innerHTML = '';
    controls.hidden = true;
    return;
  }
  list.innerHTML = `<div class="file-item">
    <span class="file-type-icon"><svg class="icon" aria-hidden="true"><use href="#i-file-text"></use></svg></span>
    <span class="file-info">
      <span class="file-name" title="${escapeHtml(pdf.file.name)}">${escapeHtml(pdf.file.name)}</span>
      <span class="file-meta">${formatBytes(pdf.file.size)} · ${pdf.pages} ${pdf.pages === 1 ? 'page' : 'pages'}</span>
    </span>
    <span class="file-actions">
      <button type="button" class="icon-btn" data-remove-file aria-label="Remove file"><svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg></button>
    </span>
  </div>`;
  controls.hidden = false;
  pagesHint.textContent = `${pdf.pages} ${pdf.pages === 1 ? 'page' : 'pages'} available. Empty means all pages.`;
}

async function addFile(files) {
  const file = files[0];
  if (!file) return;
  if (!(file.type === 'application/pdf' || /\.pdf$/i.test(file.name))) {
    showError('Choose a PDF file.');
    return;
  }
  clearError();
  resetResult();
  try {
    const PDFLib = await loadPdfLib();
    const bytes = await file.arrayBuffer();
    const doc = await PDFLib.PDFDocument.load(bytes, { updateMetadata: false });
    const pages = doc.getPageCount();
    if (!pages) throw new Error('This PDF has no pages.');
    pdf = { file, bytes, pages };
    renderFile();
    pagesInput.value = '';
    toast(`${file.name} loaded — ${pages} pages.`, 'success');
  } catch (error) {
    pdf = null;
    renderFile();
    showError(
      /encrypt|password/i.test(String(error.message))
        ? 'This PDF is password-protected. Unlock it first, then upload the unlocked copy.'
        : `That file could not be read as a PDF. ${error.message || ''}`.trim()
    );
  }
}

attachDropzone(dropzone, input, addFile);

function bindSegmented(group, attribute, onChange) {
  group.addEventListener('click', (event) => {
    const button = event.target.closest(`[data-${attribute}]`);
    if (!button) return;
    onChange(button.dataset[attribute]);
    $$(`[data-${attribute}]`, group).forEach((entry) => {
      const active = entry === button;
      entry.classList.toggle('is-active', active);
      entry.setAttribute('aria-pressed', String(active));
    });
  });
}
bindSegmented(formatGroup, 'format', (value) => {
  format = value;
});
bindSegmented(dpiGroup, 'dpi', (value) => {
  dpi = Number(value);
});

quality.addEventListener('input', () => {
  qualityValue.textContent = `${quality.value}%`;
});

convertBtn.addEventListener('click', async () => {
  if (!pdf) return;
  clearError();
  let pages;
  try {
    pages = parsePageRanges(pagesInput.value, pdf.pages);
  } catch (error) {
    showError(error.message);
    return;
  }

  setBusy(convertBtn, true);
  resetResult();
  progress.hidden = false;
  statusEl.textContent = 'Opening the PDF…';

  try {
    const pdfjs = await loadPdfJs();
    const doc = await pdfjs.getDocument({ data: new Uint8Array(pdf.bytes.slice(0)) }).promise;
    const base = fileBaseName(pdf.file.name);
    const extension = format === 'png' ? 'png' : 'jpg';
    const mime = format === 'png' ? 'image/png' : 'image/jpeg';
    const q = Number(quality.value) / 100;

    for (let index = 0; index < pages.length; index += 1) {
      const number = pages[index];
      statusEl.textContent = `Rendering page ${number} (${index + 1} of ${pages.length})…`;
      progressBar.style.width = `${(index / pages.length) * 100}%`;

      const page = await doc.getPage(number);
      const viewport = page.getViewport({ scale: dpi / 72 });
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(viewport.width));
      canvas.height = Math.max(1, Math.round(viewport.height));
      const context = canvas.getContext('2d', { alpha: format === 'png' });
      if (format !== 'png') {
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, canvas.width, canvas.height);
      }
      await page.render({ canvasContext: context, viewport }).promise;

      const blob = await new Promise((resolve, reject) =>
        canvas.toBlob((value) => (value ? resolve(value) : reject(new Error('Encoding failed.'))), mime, q)
      );
      images.push({
        name: `${base}-page-${String(number).padStart(2, '0')}.${extension}`,
        blob,
        page: number,
        width: canvas.width,
        height: canvas.height,
      });
      progressBar.style.width = `${((index + 1) / pages.length) * 100}%`;
      await new Promise((resolve) => setTimeout(resolve, 0));
    }

    renderResult();
    statusEl.textContent = `${images.length} ${images.length === 1 ? 'image' : 'images'} created at ${dpi} DPI.`;
    toast(`${images.length} ${images.length === 1 ? 'image' : 'images'} ready.`, 'success');
    resultEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } catch (error) {
    console.error(error);
    showError(`Conversion failed: ${error.message || 'unknown error'}. Try a lower resolution.`);
    toast('Conversion failed. See the message above.', 'error', 5000);
    statusEl.textContent = '';
  } finally {
    setBusy(convertBtn, false);
    progress.hidden = true;
    progressBar.style.width = '0%';
  }
});

function renderResult() {
  revokePreviews();
  resultEl.innerHTML = `<div class="panel">
    <div class="file-list-head" style="margin-bottom:10px">
      <span>${images.length} ${images.length === 1 ? 'image' : 'images'} · ${dpi} DPI · ${
        format === 'png' ? 'PNG' : 'JPG'
      }</span>
      ${images.length > 1 ? '<button type="button" class="btn btn-secondary btn-sm" data-zip>Download all (ZIP)</button>' : ''}
    </div>
    <div class="preview-grid">${images
      .map((image, index) => {
        const url = URL.createObjectURL(image.blob);
        previewUrls.push(url);
        return `<figure class="preview-card">
          <a href="${url}" target="_blank" rel="noopener" aria-label="Open page ${image.page} image"><img src="${url}" alt="Preview of page ${image.page}" loading="lazy" width="${
          image.width
        }" height="${image.height}"></a>
          <figcaption><span>Page ${image.page} · ${formatBytes(image.blob.size)}</span><a href="${url}" download="${escapeHtml(
          image.name
        )}" aria-label="Download page ${image.page}"><svg class="icon" aria-hidden="true"><use href="#i-download"></use></svg></a></figcaption>
        </figure>`;
      })
      .join('')}</div>
    <p class="result-note">Click a preview to open it full size. Each image is generated from your PDF in this browser session.</p>
  </div>`;
  resultEl.hidden = false;

  const zipBtn = resultEl.querySelector('[data-zip]');
  if (zipBtn) {
    zipBtn.addEventListener('click', async () => {
      setBusy(zipBtn, true);
      try {
        const zip = await zipBlobs(images.map(({ name, blob }) => ({ name, blob })));
        downloadBlob(zip, `${fileBaseName(pdf.file.name)}-images.zip`);
        toast('Images downloaded as a ZIP.', 'success');
      } catch (error) {
        toast(`The ZIP could not be created: ${error.message}`, 'error', 5000);
      } finally {
        setBusy(zipBtn, false);
      }
    });
  }
}

removeBtn.addEventListener('click', () => {
  pdf = null;
  renderFile();
  resetResult();
  clearError();
  statusEl.textContent = '';
});
list.addEventListener('click', (event) => {
  if (event.target.closest('[data-remove-file]')) removeBtn.click();
});
