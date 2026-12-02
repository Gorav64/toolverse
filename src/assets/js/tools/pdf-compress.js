import {
  $,
  $$,
  attachDropzone,
  canvasToBlob,
  downloadBlob,
  escapeHtml,
  fileBaseName,
  formatBytes,
  loadPdfJs,
  loadPdfLib,
  setBusy,
  toast,
} from '../ui.js';

const dropzone = $('[data-dropzone]');
const input = $('[data-file-input]');
const list = $('[data-file-list]');
const controls = $('[data-controls]');
const dpiGroup = $('[data-dpi-group]');
const quality = $('[data-quality]');
const qualityValue = $('[data-quality-value]');
const gray = $('[data-gray]');
const compressBtn = $('[data-compress]');
const clearBtn = $('[data-clear]');
const statusEl = $('[data-status]');
const progress = $('[data-progress]');
const progressBar = $('[data-progress-bar]');
const errorEl = $('[data-error]');
const errorText = $('[data-error-text]');
const resultEl = $('[data-result]');

let pdf = null;
let dpi = 150;
let lastResult = null;

function showError(message) {
  errorText.textContent = message;
  errorEl.hidden = false;
}
function clearError() {
  errorEl.hidden = true;
  errorText.textContent = '';
}
function resetResult() {
  lastResult = null;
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
      <button type="button" class="icon-btn" data-remove aria-label="Remove file"><svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg></button>
    </span>
  </div>`;
  controls.hidden = false;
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
  statusEl.textContent = 'Reading the PDF…';
  try {
    const PDFLib = await loadPdfLib();
    const bytes = await file.arrayBuffer();
    const doc = await PDFLib.PDFDocument.load(bytes, { updateMetadata: false });
    const pages = doc.getPageCount();
    if (!pages) throw new Error('This PDF has no pages.');
    pdf = { file, bytes, pages };
    renderFile();
    statusEl.textContent = '';
    toast(`${file.name} loaded — ${pages} pages.`, 'success');
  } catch (error) {
    pdf = null;
    renderFile();
    showError(
      /encrypt|password/i.test(String(error.message))
        ? 'This PDF is password-protected. Unlock it first, then upload the unlocked copy.'
        : `That file could not be read as a PDF. ${error.message || ''}`.trim()
    );
    statusEl.textContent = '';
  }
}

attachDropzone(dropzone, input, addFile);

dpiGroup.addEventListener('click', (event) => {
  const button = event.target.closest('[data-dpi]');
  if (!button) return;
  dpi = Number(button.dataset.dpi);
  $$('[data-dpi]', dpiGroup).forEach((entry) => {
    const active = entry === button;
    entry.classList.toggle('is-active', active);
    entry.setAttribute('aria-pressed', String(active));
  });
});

quality.addEventListener('input', () => {
  qualityValue.textContent = `${quality.value}%`;
});

function grayscaleCanvas(canvas) {
  const context = canvas.getContext('2d');
  const image = context.getImageData(0, 0, canvas.width, canvas.height);
  const data = image.data;
  for (let i = 0; i < data.length; i += 4) {
    const luma = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
    data[i] = luma;
    data[i + 1] = luma;
    data[i + 2] = luma;
  }
  context.putImageData(image, 0, 0);
}

compressBtn.addEventListener('click', async () => {
  if (!pdf) return;
  clearError();
  setBusy(compressBtn, true);
  resetResult();
  progress.hidden = false;

  try {
    const [pdfjs, PDFLib] = await Promise.all([loadPdfJs(), loadPdfLib()]);
    statusEl.textContent = 'Opening the PDF…';
    const doc = await pdfjs.getDocument({ data: new Uint8Array(pdf.bytes.slice(0)) }).promise;
    const output = await PDFLib.PDFDocument.create();
    const qualityValueNumber = Number(quality.value) / 100;
    const useGray = gray.checked;

    for (let number = 1; number <= doc.numPages; number += 1) {
      statusEl.textContent = `Rendering page ${number} of ${doc.numPages}…`;
      progressBar.style.width = `${((number - 1) / doc.numPages) * 100}%`;

      const page = await doc.getPage(number);
      const base = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: dpi / 72 });
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(viewport.width));
      canvas.height = Math.max(1, Math.round(viewport.height));
      const context = canvas.getContext('2d', { alpha: false });
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: context, viewport }).promise;
      if (useGray) grayscaleCanvas(canvas);

      const blob = await canvasToBlob(canvas, 'image/jpeg', qualityValueNumber);
      const image = await output.embedJpg(new Uint8Array(await blob.arrayBuffer()));
      const outPage = output.addPage([base.width, base.height]);
      outPage.drawImage(image, { x: 0, y: 0, width: base.width, height: base.height });

      progressBar.style.width = `${(number / doc.numPages) * 100}%`;
      await new Promise((resolve) => setTimeout(resolve, 0));
    }

    statusEl.textContent = 'Saving the compressed PDF…';
    output.setProducer('ToolVerse');
    output.setCreator('ToolVerse');
    const bytes = await output.save();
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const name = `${fileBaseName(pdf.file.name)}-compressed.pdf`;
    lastResult = { blob, name, inputSize: pdf.file.size, pages: doc.numPages };
    downloadBlob(blob, name);
    renderResult();
    const change = blob.size < pdf.file.size;
    toast(
      change ? 'Compressed PDF downloaded.' : 'Rebuilt PDF downloaded — it is larger than the original.',
      change ? 'success' : 'warn',
      5000
    );
    statusEl.textContent = change
      ? `Reduced from ${formatBytes(pdf.file.size)} to ${formatBytes(blob.size)}.`
      : `The rebuilt file is ${formatBytes(blob.size)} — larger than the ${formatBytes(
          pdf.file.size
        )} original. Try 110 DPI or lower quality.`;
    resultEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } catch (error) {
    console.error(error);
    showError(`Compression failed: ${error.message || 'unknown error'}.`);
    toast('Compression failed. See the message above.', 'error', 5000);
    statusEl.textContent = '';
  } finally {
    setBusy(compressBtn, false);
    progress.hidden = true;
    progressBar.style.width = '0%';
  }
});

function renderResult() {
  const result = lastResult;
  if (!result) return;
  const delta = result.blob.size - result.inputSize;
  const percent = result.inputSize ? Math.round((delta / result.inputSize) * 100) : 0;
  const smaller = delta < 0;
  resultEl.innerHTML = `<div class="panel">
    <div class="result-grid result-grid--four" style="margin-bottom:14px">
      <div class="stat stat--accent"><span class="stat-label">New size</span><span class="stat-value">${formatBytes(
        result.blob.size
      )}</span></div>
      <div class="stat"><span class="stat-label">Original</span><span class="stat-value">${formatBytes(
        result.inputSize
      )}</span></div>
      <div class="stat"><span class="stat-label">Change</span><span class="stat-value" style="color:${
        smaller ? 'var(--green)' : 'var(--amber)'
      }">${delta === 0 ? '0%' : `${smaller ? '−' : '+'}${Math.abs(percent)}%`}</span></div>
      <div class="stat"><span class="stat-label">Pages</span><span class="stat-value">${result.pages}</span></div>
    </div>
    <div class="result-actions" style="margin-top:0">
      <button type="button" class="btn btn-primary" data-download>Download compressed PDF</button>
    </div>
    <p class="result-note">Text in this file is rendered as an image. Keep your original if you need selectable text, links or form fields.${
      smaller ? '' : ' This PDF did not shrink — it was probably mostly text, which compresses better as text than as images.'
    }</p>
  </div>`;
  resultEl.hidden = false;
  resultEl.querySelector('[data-download]')?.addEventListener('click', () => {
    if (lastResult) downloadBlob(lastResult.blob, lastResult.name);
  });
}

clearBtn.addEventListener('click', () => {
  pdf = null;
  renderFile();
  resetResult();
  clearError();
  statusEl.textContent = '';
});
list.addEventListener('click', (event) => {
  if (event.target.closest('[data-remove]')) clearBtn.click();
});
