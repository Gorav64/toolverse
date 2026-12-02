import {
  $,
  attachDropzone,
  canvasToBlob,
  downloadBlob,
  escapeHtml,
  fileBaseName,
  formatBytes,
  loadImageElement,
  setBusy,
  toast,
} from '../ui.js';

const dropzone = $('[data-dropzone]');
const input = $('[data-file-input]');
const list = $('[data-file-list]');
const controls = $('[data-controls]');
const widthInput = $('[data-width]');
const heightInput = $('[data-height]');
const lock = $('[data-lock]');
const formatSelect = $('[data-format]');
const quality = $('[data-quality]');
const qualityValue = $('[data-quality-value]');
const originalHint = $('[data-original-size]');
const resizeBtn = $('[data-resize]');
const resetBtn = $('[data-reset]');
const removeBtn = $('[data-remove]');
const statusEl = $('[data-status]');
const stage = $('[data-stage]');
const errorEl = $('[data-error]');
const errorText = $('[data-error-text]');
const resultEl = $('[data-result]');

let image = null; // { file, img, url, width, height }
let lastResult = null;
let previewUrl = null;

function showError(message) {
  errorText.textContent = message;
  errorEl.hidden = false;
}
function clearError() {
  errorEl.hidden = true;
  errorText.textContent = '';
}
function clearResult() {
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = null;
  lastResult = null;
  resultEl.hidden = true;
  resultEl.innerHTML = '';
}

function renderStage() {
  if (!image) {
    stage.hidden = true;
    stage.innerHTML = '';
    controls.hidden = true;
    return;
  }
  stage.innerHTML = `<div class="image-stage"><img src="${image.url}" alt="Original preview of ${escapeHtml(
    image.file.name
  )}" width="${image.width}" height="${image.height}"></div>`;
  stage.hidden = false;
  controls.hidden = false;
}

function renderFileCard() {
  if (!image) {
    list.innerHTML = '';
    return;
  }
  list.innerHTML = `<div class="file-item">
    <span class="file-thumb"><img src="${image.url}" alt="" width="44" height="44"></span>
    <span class="file-info">
      <span class="file-name" title="${escapeHtml(image.file.name)}">${escapeHtml(image.file.name)}</span>
      <span class="file-meta">${formatBytes(image.file.size)} · ${image.width}×${image.height} px</span>
    </span>
    <span class="file-actions">
      <button type="button" class="icon-btn" data-remove-file aria-label="Remove image"><svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg></button>
    </span>
  </div>`;
}

function setWidths(width, height) {
  widthInput.value = String(Math.round(width));
  heightInput.value = String(Math.round(height));
}

async function addFile(files) {
  const file = files[0];
  if (!file) return;
  if (!(/^image\/(jpeg|png|webp|gif|bmp)$/.test(file.type) || /\.(jpe?g|png|webp|gif|bmp)$/i.test(file.name))) {
    showError('Choose a JPG, PNG, WebP, GIF or BMP image.');
    return;
  }
  clearError();
  clearResult();
  try {
    if (image) URL.revokeObjectURL(image.url);
    const { img, url } = await loadImageElement(file);
    image = { file, img, url, width: img.naturalWidth, height: img.naturalHeight };
    renderFileCard();
    renderStage();
    setWidths(image.width, image.height);
    originalHint.textContent = `Original: ${image.width}×${image.height} px (${formatBytes(file.size)}).`;
    statusEl.textContent = '';
    toast(`${file.name} loaded.`, 'success');
  } catch (error) {
    image = null;
    renderFileCard();
    renderStage();
    showError(error.message);
  }
}

attachDropzone(dropzone, input, addFile);

widthInput.addEventListener('input', () => {
  if (!image || !lock.checked) return;
  const width = Number(widthInput.value);
  if (width > 0) heightInput.value = String(Math.max(1, Math.round((width / image.width) * image.height)));
});
heightInput.addEventListener('input', () => {
  if (!image || !lock.checked) return;
  const height = Number(heightInput.value);
  if (height > 0) widthInput.value = String(Math.max(1, Math.round((height / image.height) * image.width)));
});
quality.addEventListener('input', () => {
  qualityValue.textContent = `${quality.value}%`;
});
resetBtn.addEventListener('click', () => {
  if (!image) return;
  setWidths(image.width, image.height);
});
removeBtn.addEventListener('click', () => {
  if (image) URL.revokeObjectURL(image.url);
  image = null;
  clearResult();
  clearError();
  renderFileCard();
  renderStage();
  statusEl.textContent = '';
});
list.addEventListener('click', (event) => {
  if (event.target.closest('[data-remove-file]')) removeBtn.click();
});

resizeBtn.addEventListener('click', async () => {
  if (!image) return;
  clearError();
  const width = Number(widthInput.value);
  const height = Number(heightInput.value);
  if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1) {
    showError('Enter a width and height of at least 1 pixel.');
    return;
  }
  if (width > 12000 || height > 12000) {
    showError('Keep dimensions below 12,000 px to stay within browser canvas limits.');
    return;
  }

  setBusy(resizeBtn, true);
  clearResult();
  statusEl.textContent = 'Resizing…';
  try {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width);
    canvas.height = Math.round(height);
    const context = canvas.getContext('2d');
    context.imageSmoothingQuality = 'high';
    const chosen = formatSelect.value;
    const type =
      chosen === 'keep'
        ? /^image\/(jpeg|png|webp)$/.test(image.file.type)
          ? image.file.type
          : 'image/jpeg'
        : chosen;
    if (type === 'image/jpeg') {
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
    context.drawImage(image.img, 0, 0, canvas.width, canvas.height);
    const blob = await canvasToBlob(canvas, type, type === 'image/png' ? undefined : Number(quality.value) / 100);
    const extension = blob.type === 'image/webp' ? 'webp' : blob.type === 'image/png' ? 'png' : 'jpg';
    const name = `${fileBaseName(image.file.name)}-${canvas.width}x${canvas.height}.${extension}`;
    lastResult = { blob, name, width: canvas.width, height: canvas.height };
    previewUrl = URL.createObjectURL(blob);
    downloadBlob(blob, name);
    renderResult();
    statusEl.textContent = `Resized to ${canvas.width}×${canvas.height} px.`;
    toast('Resized image downloaded.', 'success');
    resultEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } catch (error) {
    console.error(error);
    showError(`Resizing failed: ${error.message || 'unknown error'}.`);
    toast('Resizing failed. See the message above.', 'error', 5000);
    statusEl.textContent = '';
  } finally {
    setBusy(resizeBtn, false);
  }
});

function renderResult() {
  const result = lastResult;
  if (!result) return;
  resultEl.innerHTML = `<div class="panel">
    <div class="result-grid result-grid--four" style="margin-bottom:14px">
      <div class="stat stat--accent"><span class="stat-label">New size</span><span class="stat-value">${formatBytes(
        result.blob.size
      )}</span></div>
      <div class="stat"><span class="stat-label">Dimensions</span><span class="stat-value" style="font-size:17px">${
        result.width
      }×${result.height}</span></div>
      <div class="stat"><span class="stat-label">Original</span><span class="stat-value" style="font-size:17px">${
        image.width
      }×${image.height}</span></div>
      <div class="stat"><span class="stat-label">Format</span><span class="stat-value" style="font-size:17px">${result.name
        .split('.')
        .pop()
        .toUpperCase()}</span></div>
    </div>
    <div class="image-stage" style="margin-bottom:14px"><img src="${previewUrl}" alt="Resized result preview" width="${
    result.width
  }" height="${result.height}"></div>
    <div class="result-actions" style="margin-top:0">
      <button type="button" class="btn btn-primary" data-download>Download again</button>
    </div>
  </div>`;
  resultEl.hidden = false;
  resultEl.querySelector('[data-download]')?.addEventListener('click', () => {
    if (lastResult) downloadBlob(lastResult.blob, lastResult.name);
  });
}
