import {
  $,
  $$,
  attachDropzone,
  downloadBlob,
  escapeHtml,
  fileBaseName,
  formatBytes,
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
const rangesInput = $('[data-ranges]');
const pagesHint = $('[data-pages-hint]');
const modeGroup = $('[data-mode-group]');
const splitBtn = $('[data-split]');
const removeBtn = $('[data-remove-file]');
const statusEl = $('[data-status]');
const errorEl = $('[data-error]');
const errorText = $('[data-error-text]');
const resultEl = $('[data-result]');
const loadingEl = $('[data-loading]');

let pdf = null; // { file, pages, bytes }
let mode = 'single';
let outputs = [];

function showError(message) {
  errorText.textContent = message;
  errorEl.hidden = false;
}
function clearError() {
  errorEl.hidden = true;
  errorText.textContent = '';
}
function resetResult() {
  outputs = [];
  resultEl.hidden = true;
  resultEl.innerHTML = '';
}

function renderFile() {
  if (!pdf) {
    list.innerHTML = '';
    controls.hidden = true;
    pagesHint.textContent = 'Leave empty to use every page. Separate ranges with commas.';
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
  pagesHint.textContent = `This PDF has ${pdf.pages} ${pdf.pages === 1 ? 'page' : 'pages'}. Leave empty to use all of them.`;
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
  statusEl.textContent = '';
  loadingEl.hidden = false;
  try {
    const PDFLib = await loadPdfLib();
    const bytes = await file.arrayBuffer();
    const doc = await PDFLib.PDFDocument.load(bytes, { updateMetadata: false });
    const pages = doc.getPageCount();
    if (!pages) throw new Error('This PDF has no pages.');
    pdf = { file, pages, bytes };
    renderFile();
    rangesInput.value = '';
    toast(`${file.name} loaded — ${pages} pages.`, 'success');
  } catch (error) {
    pdf = null;
    renderFile();
    const message = /encrypt|password/i.test(String(error.message))
      ? 'This PDF is password-protected. Unlock it first, then upload the unlocked copy.'
      : `That file could not be read as a PDF. ${error.message || ''}`.trim();
    showError(message);
  } finally {
    loadingEl.hidden = true;
  }
}

attachDropzone(dropzone, input, addFile);

function currentChunks() {
  const raw = rangesInput.value.trim();
  if (mode === 'separate' && !raw) {
    return Array.from({ length: pdf.pages }, (_, index) => [index + 1]);
  }
  if (mode === 'separate') {
    return raw
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => parsePageRanges(part, pdf.pages));
  }
  return [parsePageRanges(raw, pdf.pages)];
}

modeGroup.addEventListener('click', (event) => {
  const button = event.target.closest('[data-mode]');
  if (!button) return;
  mode = button.dataset.mode;
  $$('[data-mode]', modeGroup).forEach((entry) => {
    const active = entry === button;
    entry.classList.toggle('is-active', active);
    entry.setAttribute('aria-pressed', String(active));
  });
  resetResult();
});

splitBtn.addEventListener('click', async () => {
  if (!pdf) return;
  clearError();
  let chunks;
  try {
    chunks = currentChunks();
  } catch (error) {
    showError(error.message);
    return;
  }
  const totalSelected = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  if (!totalSelected) {
    showError('Enter at least one page or range.');
    return;
  }

  setBusy(splitBtn, true);
  statusEl.textContent = 'Preparing pages…';
  resetResult();
  try {
    const PDFLib = await loadPdfLib();
    const base = fileBaseName(pdf.file.name);
    const source = await PDFLib.PDFDocument.load(pdf.bytes, { updateMetadata: false });

    const files = [];
    for (const chunk of chunks) {
      const output = await PDFLib.PDFDocument.create();
      const pages = await output.copyPages(source, chunk.map((page) => page - 1));
      pages.forEach((page) => output.addPage(page));
      const label =
        chunk.length === 1
          ? `page-${chunk[0]}`
          : `pages-${chunk[0]}-${chunk[chunk.length - 1]}`;
      output.setProducer('ToolVerse');
      output.setCreator('ToolVerse');
      const bytes = await output.save();
      files.push({
        name: `${base}-${label}.pdf`,
        blob: new Blob([bytes], { type: 'application/pdf' }),
        pages: chunk.length,
      });
      await new Promise((resolve) => setTimeout(resolve, 0));
    }

    if (files.length === 1) {
      outputs = files;
      const file = files[0];
      downloadBlob(file.blob, file.name);
      toast('Split PDF downloaded.', 'success');
      statusEl.textContent = `Exported ${file.pages} ${file.pages === 1 ? 'page' : 'pages'}.`;
    } else {
      statusEl.textContent = 'Packaging files into a ZIP…';
      const zip = await zipBlobs(files.map((file) => ({ name: file.name, blob: file.blob })));
      outputs = [{ name: `${base}-split.zip`, blob: zip, pages: totalSelected, zip: true, inner: files }];
      downloadBlob(zip, outputs[0].name);
      toast(`${files.length} PDFs downloaded as a ZIP.`, 'success');
      statusEl.textContent = `Exported ${files.length} files (${totalSelected} pages).`;
    }

    renderResult(totalSelected);
    resultEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } catch (error) {
    console.error(error);
    showError(`The split failed: ${error.message || 'unknown error'}. Try different ranges.`);
    toast('The split failed. See the message above.', 'error', 5000);
  } finally {
    setBusy(splitBtn, false);
  }
});

function renderResult(selectedPages) {
  const main = outputs[0];
  const rows = main.zip
    ? main.inner
        .map(
          (file) =>
            `<li style="display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid var(--line-soft)"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(
              file.name
            )}</span><span class="hint" style="margin:0;white-space:nowrap">${formatBytes(file.blob.size)}</span></li>`
        )
        .join('')
    : '';

  resultEl.innerHTML = `<div class="panel">
    <div class="result-grid result-grid--four" style="margin-bottom:14px">
      <div class="stat stat--accent"><span class="stat-label">Output size</span><span class="stat-value">${formatBytes(
        main.blob.size
      )}</span></div>
      <div class="stat"><span class="stat-label">Pages selected</span><span class="stat-value">${selectedPages}</span></div>
      <div class="stat"><span class="stat-label">Files</span><span class="stat-value">${
        main.zip ? main.inner.length : 1
      }</span></div>
      <div class="stat"><span class="stat-label">Format</span><span class="stat-value" style="font-size:18px">${
        main.zip ? 'ZIP' : 'PDF'
      }</span></div>
    </div>
    ${
      rows
        ? `<ul class="output-box" style="list-style:none;padding:10px 16px;margin:0 0 14px">${rows}</ul>`
        : ''
    }
    <div class="result-actions" style="margin-top:0">
      <button type="button" class="btn btn-primary" data-download>Download ${main.zip ? 'ZIP' : 'PDF'}</button>
    </div>
    <p class="result-note">Each range is exported in the order you entered it. Pages that are not listed are left out.</p>
  </div>`;

  resultEl.hidden = false;
  const download = resultEl.querySelector('[data-download]');
  download?.addEventListener('click', () => {
    if (main) downloadBlob(main.blob, main.name);
  });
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
