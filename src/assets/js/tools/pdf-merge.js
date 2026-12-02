import {
  $,
  attachDropzone,
  downloadBlob,
  escapeHtml,
  formatBytes,
  loadPdfLib,
  setBusy,
  toast,
} from '../ui.js';

const dropzone = $('[data-dropzone]');
const input = $('[data-file-input]');
const list = $('[data-file-list]');
const listHead = $('[data-list-head]');
const countEl = $('[data-count]');
const controls = $('[data-controls]');
const nameInput = $('[data-name]');
const mergeBtn = $('[data-merge]');
const clearBtn = $('[data-clear]');
const statusEl = $('[data-status]');
const errorEl = $('[data-error]');
const errorText = $('[data-error-text]');
const resultEl = $('[data-result]');

let items = [];
let nextId = 1;
let dragId = null;
let lastResult = null;

const pdfIcon = '<svg class="icon" aria-hidden="true"><use href="#i-file-text"></use></svg>';
const gripIcon = '<svg class="icon" aria-hidden="true"><use href="#i-grip"></use></svg>';

function showError(message) {
  errorText.textContent = message;
  errorEl.hidden = false;
}
function clearError() {
  errorEl.hidden = true;
  errorText.textContent = '';
}

function friendlyError(error) {
  const message = String(error?.message || error);
  if (/encrypt|password/i.test(message)) return 'is password-protected. Unlock it first, then add the unlocked copy.';
  if (/header|invalid|parse/i.test(message)) return 'does not appear to be a valid PDF.';
  return 'could not be read. It may be damaged or unsupported.';
}

function render() {
  const totalPages = items.reduce((sum, item) => sum + item.pages, 0);
  list.innerHTML = items
    .map(
      (item, index) => `<div class="file-item" data-file-item draggable="true" data-id="${item.id}">
      <span class="drag-handle" aria-hidden="true">${gripIcon}</span>
      <span class="file-type-icon">${pdfIcon}</span>
      <span class="file-info">
        <span class="file-name" title="${escapeHtml(item.file.name)}">${escapeHtml(item.file.name)}</span>
        <span class="file-meta">${formatBytes(item.file.size)} · ${item.pages} ${item.pages === 1 ? 'page' : 'pages'}</span>
      </span>
      <span class="file-actions">
        <button type="button" class="icon-btn" data-action="up" aria-label="Move ${escapeHtml(item.file.name)} up" ${
          index === 0 ? 'disabled' : ''
        }><svg class="icon" aria-hidden="true"><use href="#i-chevron-up"></use></svg></button>
        <button type="button" class="icon-btn" data-action="down" aria-label="Move ${escapeHtml(item.file.name)} down" ${
          index === items.length - 1 ? 'disabled' : ''
        }><svg class="icon" aria-hidden="true"><use href="#i-chevron-down"></use></svg></button>
        <button type="button" class="icon-btn" data-action="remove" aria-label="Remove ${escapeHtml(item.file.name)}"><svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg></button>
      </span>
    </div>`
    )
    .join('');

  listHead.hidden = items.length === 0;
  controls.hidden = items.length === 0;
  countEl.textContent = `${items.length} ${items.length === 1 ? 'file' : 'files'} · ${totalPages} ${
    totalPages === 1 ? 'page' : 'pages'
  } total`;
  if (lastResult) {
    resultEl.hidden = false;
  }
}

async function addFiles(files) {
  const pdfs = files.filter(
    (file) => file.type === 'application/pdf' || /\.pdf$/i.test(file.name)
  );
  const skipped = files.length - pdfs.length;
  if (skipped > 0) toast(`${skipped} non-PDF ${skipped === 1 ? 'file was' : 'files were'} skipped.`, 'warn');
  if (!pdfs.length) {
    if (!skipped) showError('Choose at least one PDF file.');
    return;
  }

  clearError();
  lastResult = null;
  resultEl.hidden = true;
  const loading = $('[data-loading]');
  loading.hidden = false;
  const failures = [];

  try {
    const PDFLib = await loadPdfLib();
    for (const file of pdfs) {
      try {
        const doc = await PDFLib.PDFDocument.load(await file.arrayBuffer(), { updateMetadata: false });
        const pages = doc.getPageCount();
        if (!pages) {
          failures.push(`${file.name} has no pages.`);
          continue;
        }
        items.push({ id: nextId++, file, pages });
      } catch (error) {
        failures.push(`${file.name} ${friendlyError(error)}`);
      }
    }
  } catch (error) {
    showError(error.message || 'The PDF library could not be loaded.');
    return;
  } finally {
    loading.hidden = true;
    render();
  }

  if (failures.length) {
    showError(failures.join(' '));
    toast(`${failures.length} file${failures.length === 1 ? ' was' : 's were'} not added.`, 'error', 5200);
  } else if (pdfs.length) {
    toast(`${pdfs.length} PDF${pdfs.length === 1 ? '' : 's'} added.`, 'success');
  }
}

attachDropzone(dropzone, input, addFiles);

list.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const item = button.closest('[data-id]');
  if (!item) return;
  const index = items.findIndex((entry) => String(entry.id) === item.dataset.id);
  if (index < 0) return;
  const action = button.dataset.action;
  if (action === 'remove') {
    items.splice(index, 1);
    if (!items.length) {
      lastResult = null;
      resultEl.hidden = true;
    }
  } else if (action === 'up' && index > 0) {
    [items[index - 1], items[index]] = [items[index], items[index - 1]];
  } else if (action === 'down' && index < items.length - 1) {
    [items[index + 1], items[index]] = [items[index], items[index + 1]];
  }
  lastResult = null;
  resultEl.hidden = true;
  render();
});

clearBtn.addEventListener('click', () => {
  items = [];
  lastResult = null;
  resultEl.hidden = true;
  clearError();
  render();
  statusEl.textContent = '';
});

list.addEventListener('dragstart', (event) => {
  const item = event.target.closest('[data-id]');
  if (!item) return;
  dragId = item.dataset.id;
  item.classList.add('is-dragging');
  event.dataTransfer.effectAllowed = 'move';
  try {
    event.dataTransfer.setData('text/plain', dragId);
  } catch {
    /* ignore */
  }
});
list.addEventListener('dragover', (event) => {
  if (dragId) event.preventDefault();
});
list.addEventListener('drop', (event) => {
  if (!dragId) return;
  event.preventDefault();
  const target = event.target.closest('[data-id]');
  if (!target) return;
  const from = items.findIndex((entry) => String(entry.id) === dragId);
  const to = items.findIndex((entry) => String(entry.id) === target.dataset.id);
  if (from < 0 || to < 0 || from === to) return;
  const [moved] = items.splice(from, 1);
  items.splice(to, 0, moved);
  dragId = null;
  lastResult = null;
  resultEl.hidden = true;
  render();
});
list.addEventListener('dragend', () => {
  dragId = null;
  list.querySelectorAll('.is-dragging').forEach((el) => el.classList.remove('is-dragging'));
});

function resultMarkup(result) {
  return `<div class="panel" style="margin-top:4px">
    <div class="result-grid result-grid--four" style="margin-bottom:14px">
      <div class="stat stat--accent"><span class="stat-label">Output size</span><span class="stat-value">${formatBytes(
        result.blob.size
      )}</span></div>
      <div class="stat"><span class="stat-label">Pages</span><span class="stat-value">${result.pages}</span></div>
      <div class="stat"><span class="stat-label">Source files</span><span class="stat-value">${result.files}</span></div>
      <div class="stat"><span class="stat-label">Format</span><span class="stat-value" style="font-size:18px">PDF</span></div>
    </div>
    <div class="result-actions" style="margin-top:0">
      <button type="button" class="btn btn-primary" data-download>Download merged PDF</button>
    </div>
    <p class="result-note">The file was built from the pages of your source documents and downloaded to your device.</p>
  </div>`;
}

mergeBtn.addEventListener('click', async () => {
  if (!items.length) return;
  clearError();
  setBusy(mergeBtn, true);
  statusEl.textContent = `Merging ${items.length} files…`;
  try {
    const PDFLib = await loadPdfLib();
    const output = await PDFLib.PDFDocument.create();
    let totalPages = 0;

    for (const item of items) {
      statusEl.textContent = `Adding ${item.file.name}…`;
      const source = await PDFLib.PDFDocument.load(await item.file.arrayBuffer(), {
        updateMetadata: false,
      });
      const pages = await output.copyPages(source, source.getPageIndices());
      pages.forEach((page) => output.addPage(page));
      totalPages += pages.length;
      await new Promise((resolve) => setTimeout(resolve, 0));
    }

    const baseName = (nameInput.value.trim() || 'toolverse-merged').replace(/[\\/:*?"<>|]+/g, '-');
    const filename = `${baseName}.pdf`;
    output.setTitle(baseName);
    output.setProducer('ToolVerse');
    output.setCreator('ToolVerse');

    const bytes = await output.save();
    const blob = new Blob([bytes], { type: 'application/pdf' });
    lastResult = { blob, filename, pages: totalPages, files: items.length };
    downloadBlob(blob, filename);

    resultEl.innerHTML = resultMarkup(lastResult);
    resultEl.hidden = false;
    resultEl.querySelector('[data-download]')?.addEventListener('click', () => {
      if (lastResult) downloadBlob(lastResult.blob, lastResult.filename);
    });

    statusEl.textContent = `Merged ${totalPages} pages from ${items.length} files.`;
    toast('Merged PDF downloaded.', 'success');
    resultEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } catch (error) {
    console.error(error);
    showError(`The merge failed: ${error.message || 'unknown error'}. Try fewer or smaller files.`);
    toast('The merge failed. See the message above.', 'error', 5000);
    statusEl.textContent = '';
  } finally {
    setBusy(mergeBtn, false);
  }
});
