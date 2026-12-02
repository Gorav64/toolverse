import {
  $,
  attachDropzone,
  downloadBlob,
  escapeHtml,
  formatBytes,
  loadImageElement,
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
const sizeSelect = $('[data-size]');
const orientationSelect = $('[data-orientation]');
const marginSelect = $('[data-margin]');
const buildBtn = $('[data-build]');
const clearBtn = $('[data-clear]');
const statusEl = $('[data-status]');
const errorEl = $('[data-error]');
const errorText = $('[data-error-text]');
const resultEl = $('[data-result]');
const loadingEl = $('[data-loading]');

const PAGE_SIZES = {
  a4: [595.28, 841.89],
  letter: [612, 792],
};

let items = [];
let nextId = 1;
let dragId = null;
let lastResult = null;

const gripIcon = '<svg class="icon" aria-hidden="true"><use href="#i-grip"></use></svg>';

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
function revoke(url) {
  if (url) URL.revokeObjectURL(url);
}

function render() {
  list.innerHTML = items
    .map(
      (item, index) => `<div class="file-item" data-file-item draggable="true" data-id="${item.id}">
      <span class="drag-handle" aria-hidden="true">${gripIcon}</span>
      <span class="file-thumb"><img src="${item.url}" alt="" loading="lazy" width="44" height="44"></span>
      <span class="file-info">
        <span class="file-name" title="${escapeHtml(item.file.name)}">${escapeHtml(item.file.name)}</span>
        <span class="file-meta">${formatBytes(item.file.size)} · ${item.width}×${item.height} px</span>
      </span>
      <span class="file-actions">
        <button type="button" class="icon-btn" data-action="up" aria-label="Move ${escapeHtml(
          item.file.name
        )} up" ${index === 0 ? 'disabled' : ''}><svg class="icon" aria-hidden="true"><use href="#i-chevron-up"></use></svg></button>
        <button type="button" class="icon-btn" data-action="down" aria-label="Move ${escapeHtml(
          item.file.name
        )} down" ${index === items.length - 1 ? 'disabled' : ''}><svg class="icon" aria-hidden="true"><use href="#i-chevron-down"></use></svg></button>
        <button type="button" class="icon-btn" data-action="remove" aria-label="Remove ${escapeHtml(
          item.file.name
        )}"><svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg></button>
      </span>
    </div>`
    )
    .join('');
  listHead.hidden = items.length === 0;
  controls.hidden = items.length === 0;
  countEl.textContent = `${items.length} ${items.length === 1 ? 'image' : 'images'} · page order follows this list`;
}

async function addFiles(files) {
  const supported = files.filter(
    (file) => /^image\/(jpeg|png|webp)$/.test(file.type) || /\.(jpe?g|png|webp)$/i.test(file.name)
  );
  const skipped = files.length - supported.length;
  if (skipped > 0) toast(`${skipped} unsupported ${skipped === 1 ? 'file was' : 'files were'} skipped.`, 'warn');
  if (!supported.length) {
    if (!skipped) showError('Choose JPG, PNG or WebP images.');
    return;
  }

  clearError();
  resetResult();
  loadingEl.hidden = false;
  const failures = [];
  try {
    for (const file of supported) {
      try {
        const { img, url } = await loadImageElement(file);
        if (!img.naturalWidth || !img.naturalHeight) throw new Error('empty image');
        items.push({
          id: nextId++,
          file,
          url,
          width: img.naturalWidth,
          height: img.naturalHeight,
        });
      } catch (error) {
        failures.push(file.name);
      }
    }
  } finally {
    loadingEl.hidden = true;
    render();
  }

  if (failures.length) {
    showError(`Could not read: ${failures.join(', ')}.`);
  }
  if (items.length > 30) toast('That is a lot of images — building may take a moment.', 'info', 4000);
}

attachDropzone(dropzone, input, addFiles);

list.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const card = button.closest('[data-id]');
  if (!card) return;
  const index = items.findIndex((entry) => String(entry.id) === card.dataset.id);
  if (index < 0) return;
  const action = button.dataset.action;
  if (action === 'remove') {
    revoke(items[index].url);
    items.splice(index, 1);
  } else if (action === 'up' && index > 0) {
    [items[index - 1], items[index]] = [items[index], items[index - 1]];
  } else if (action === 'down' && index < items.length - 1) {
    [items[index + 1], items[index]] = [items[index], items[index + 1]];
  }
  resetResult();
  render();
});

list.addEventListener('dragstart', (event) => {
  const card = event.target.closest('[data-id]');
  if (!card) return;
  dragId = card.dataset.id;
  card.classList.add('is-dragging');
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
  resetResult();
  render();
});
list.addEventListener('dragend', () => {
  dragId = null;
  list.querySelectorAll('.is-dragging').forEach((el) => el.classList.remove('is-dragging'));
});

clearBtn.addEventListener('click', () => {
  items.forEach((item) => revoke(item.url));
  items = [];
  resetResult();
  clearError();
  render();
  statusEl.textContent = '';
});

async function imageBytes(item) {
  const type = item.file.type || (/\.png$/i.test(item.file.name) ? 'image/png' : /\.webp$/i.test(item.file.name) ? 'image/webp' : 'image/jpeg');
  if (type === 'image/png' || type === 'image/jpeg') {
    return { kind: type === 'image/png' ? 'png' : 'jpg', bytes: new Uint8Array(await item.file.arrayBuffer()) };
  }
  const { img, url } = await loadImageElement(item.file);
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  canvas.getContext('2d').drawImage(img, 0, 0);
  revoke(url);
  const blob = await new Promise((resolve, reject) =>
    canvas.toBlob((value) => (value ? resolve(value) : reject(new Error('Image encoding failed.'))), 'image/png')
  );
  return { kind: 'png', bytes: new Uint8Array(await blob.arrayBuffer()) };
}

buildBtn.addEventListener('click', async () => {
  if (!items.length) return;
  clearError();
  setBusy(buildBtn, true);
  resetResult();
  statusEl.textContent = 'Building the PDF…';

  try {
    const PDFLib = await loadPdfLib();
    const doc = await PDFLib.PDFDocument.create();
    const margin = Number(marginSelect.value) || 0;
    const sizeKey = sizeSelect.value;
    const orientation = orientationSelect.value;

    for (let index = 0; index < items.length; index += 1) {
      const item = items[index];
      statusEl.textContent = `Adding image ${index + 1} of ${items.length}…`;
      const data = await imageBytes(item);
      const image = data.kind === 'png' ? await doc.embedPng(data.bytes) : await doc.embedJpg(data.bytes);

      let pageWidth;
      let pageHeight;
      if (sizeKey === 'fit') {
        pageWidth = image.width + margin * 2;
        pageHeight = image.height + margin * 2;
      } else {
        const [shortSide, longSide] = PAGE_SIZES[sizeKey];
        const landscape =
          orientation === 'landscape' || (orientation === 'auto' && item.width > item.height);
        pageWidth = landscape ? longSide : shortSide;
        pageHeight = landscape ? shortSide : longSide;
      }

      const page = doc.addPage([pageWidth, pageHeight]);
      const boxWidth = pageWidth - margin * 2;
      const boxHeight = pageHeight - margin * 2;
      const scale = Math.min(boxWidth / image.width, boxHeight / image.height);
      const drawWidth = image.width * scale;
      const drawHeight = image.height * scale;
      page.drawImage(image, {
        x: margin + (boxWidth - drawWidth) / 2,
        y: margin + (boxHeight - drawHeight) / 2,
        width: drawWidth,
        height: drawHeight,
      });
      await new Promise((resolve) => setTimeout(resolve, 0));
    }

    const baseName = (nameInput.value.trim() || 'toolverse-images').replace(/[\\/:*?"<>|]+/g, '-');
    const filename = `${baseName}.pdf`;
    doc.setTitle(baseName);
    doc.setProducer('ToolVerse');
    doc.setCreator('ToolVerse');
    const bytes = await doc.save();
    const blob = new Blob([bytes], { type: 'application/pdf' });
    lastResult = { blob, filename, pages: items.length };
    downloadBlob(blob, filename);
    renderResult();
    statusEl.textContent = `Created a ${items.length}-page PDF.`;
    toast('Image PDF downloaded.', 'success');
    resultEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } catch (error) {
    console.error(error);
    showError(`Could not build the PDF: ${error.message || 'unknown error'}.`);
    toast('The PDF could not be built.', 'error', 5000);
    statusEl.textContent = '';
  } finally {
    setBusy(buildBtn, false);
  }
});

function renderResult() {
  const result = lastResult;
  resultEl.innerHTML = `<div class="panel">
    <div class="result-grid result-grid--four" style="margin-bottom:14px">
      <div class="stat stat--accent"><span class="stat-label">PDF size</span><span class="stat-value">${formatBytes(
        result.blob.size
      )}</span></div>
      <div class="stat"><span class="stat-label">Pages</span><span class="stat-value">${result.pages}</span></div>
      <div class="stat"><span class="stat-label">Page size</span><span class="stat-value" style="font-size:16px">${escapeHtml(
        sizeSelect.options[sizeSelect.selectedIndex].text
      )}</span></div>
      <div class="stat"><span class="stat-label">Margin</span><span class="stat-value" style="font-size:16px">${
        Number(marginSelect.value) === 0 ? 'None' : `${marginSelect.value} pt`
      }</span></div>
    </div>
    <div class="result-actions" style="margin-top:0">
      <button type="button" class="btn btn-primary" data-download>Download PDF</button>
    </div>
    <p class="result-note">Pages appear in the same order as the list above. Change the order or options and create again if needed.</p>
  </div>`;
  resultEl.hidden = false;
  resultEl.querySelector('[data-download]')?.addEventListener('click', () => {
    if (lastResult) downloadBlob(lastResult.blob, lastResult.filename);
  });
}
