import {
  $,
  $$,
  attachDropzone,
  canvasToBlob,
  downloadBlob,
  escapeHtml,
  fileBaseName,
  formatBytes,
  loadImageElement,
  toast,
} from '../ui.js';

const dropzone = $('[data-dropzone]');
const input = $('[data-file-input]');
const list = $('[data-file-list]');
const controls = $('[data-controls]');
const ratioGroup = $('[data-ratio-group]');
const formatSelect = $('[data-format]');
const quality = $('[data-quality]');
const qualityValue = $('[data-quality-value]');
const cropBtn = $('[data-crop]');
const resetBtn = $('[data-reset]');
const removeBtn = $('[data-remove]');
const statusEl = $('[data-status]');
const stageEl = $('[data-stage]');
const errorEl = $('[data-error]');
const errorText = $('[data-error-text]');
const resultEl = $('[data-result]');

let image = null;
let ratio = 0;
let box = { x: 10, y: 10, w: 80, h: 80 };
let boxEl = null;
let imgEl = null;
let previewUrl = null;
let lastResult = null;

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
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

function renderFileCard() {
  if (!image) {
    list.innerHTML = '';
    controls.hidden = true;
    return;
  }
  list.innerHTML = `<div class="file-item">
    <span class="file-thumb"><img src="${image.url}" alt="" width="44" height="44"></span>
    <span class="file-info">
      <span class="file-name">${escapeHtml(image.file.name)}</span>
      <span class="file-meta">${formatBytes(image.file.size)} · ${image.width}×${image.height} px</span>
    </span>
    <span class="file-actions"><button type="button" class="icon-btn" data-remove-file aria-label="Remove image"><svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg></button></span>
  </div>`;
  controls.hidden = false;
}

function applyBox() {
  if (!boxEl) return;
  boxEl.style.left = `${box.x}%`;
  boxEl.style.top = `${box.y}%`;
  boxEl.style.width = `${box.w}%`;
  boxEl.style.height = `${box.h}%`;
  boxEl.classList.toggle('is-locked', ratio > 0);
  const readout = boxEl.querySelector('[data-readout]');
  if (readout && image) {
    readout.textContent = `${Math.round((box.w / 100) * image.width)} × ${Math.round(
      (box.h / 100) * image.height
    )} px`;
  }
}

function fitRatio(target) {
  ratio = target;
  if (!image) return;
  if (!target) {
    box = { x: 10, y: 10, w: 80, h: 80 };
  } else {
    const imageAspect = image.width / image.height;
    let w;
    let h;
    if (target >= imageAspect) {
      w = 90;
      h = (w * imageAspect) / target;
    } else {
      h = 90;
      w = (h * target) / imageAspect;
    }
    box = { x: (100 - w) / 2, y: (100 - h) / 2, w, h };
  }
  applyBox();
}

function renderStage() {
  if (!image) {
    stageEl.hidden = true;
    stageEl.innerHTML = '';
    return;
  }
  stageEl.innerHTML = `<div class="crop-stage" data-crop-stage>
    <img src="${image.url}" alt="Image ready to crop: ${escapeHtml(image.file.name)}" draggable="false">
    <div class="crop-box" data-crop-box style="left:${box.x}%;top:${box.y}%;width:${box.w}%;height:${box.h}%">
      <div class="crop-grid"></div>
      <span class="crop-readout" data-readout></span>
      ${['nw', 'ne', 'sw', 'se', 'n', 'e', 's', 'w']
        .map((handle) => `<span class="crop-handle" data-handle="${handle}"></span>`)
        .join('')}
    </div>
  </div>`;
  stageEl.hidden = false;
  boxEl = $('[data-crop-box]', stageEl);
  imgEl = $('img', stageEl);
  applyBox();
  boxEl.addEventListener('pointerdown', onPointerDown);
}

function onPointerDown(event) {
  if (!image) return;
  const handle = event.target.closest('[data-handle]')?.dataset.handle;
  const inside = event.target.closest('[data-crop-box]');
  if (!inside) return;
  if (!handle && event.target !== inside && event.target.closest('[data-handle]') === null) {
    // clicks on children such as the grid are treated as moves
  }
  event.preventDefault();

  const rect = imgEl.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const start = {
    x: event.clientX,
    y: event.clientY,
    box: { ...box },
    rectWidth: rect.width,
    rectHeight: rect.height,
  };
  const moveMode = handle || 'move';
  boxEl.setPointerCapture(event.pointerId);

  const onMove = (moveEvent) => {
    const dx = ((moveEvent.clientX - start.x) / start.rectWidth) * 100;
    const dy = ((moveEvent.clientY - start.y) / start.rectHeight) * 100;
    if (moveMode === 'move') {
      box.x = clamp(start.box.x + dx, 0, 100 - start.box.w);
      box.y = clamp(start.box.y + dy, 0, 100 - start.box.h);
    } else if (ratio > 0 && ['nw', 'ne', 'sw', 'se'].includes(moveMode)) {
      resizeLocked(moveMode, dx, dy, start);
    } else {
      resizeFree(moveMode, dx, dy, start);
    }
    applyBox();
  };
  const stop = () => {
    boxEl.removeEventListener('pointermove', onMove);
    boxEl.removeEventListener('pointerup', stop);
    boxEl.removeEventListener('pointercancel', stop);
  };
  boxEl.addEventListener('pointermove', onMove);
  boxEl.addEventListener('pointerup', stop);
  boxEl.addEventListener('pointercancel', stop);
}

function resizeFree(mode, dx, dy, start) {
  const minW = Math.max(3, (32 / start.rectWidth) * 100);
  const minH = Math.max(3, (32 / start.rectHeight) * 100);
  let { x, y, w, h } = start.box;
  if (mode.includes('e')) w = clamp(start.box.w + dx, minW, 100 - start.box.x);
  if (mode.includes('w')) {
    const right = start.box.x + start.box.w;
    x = clamp(start.box.x + dx, 0, right - minW);
    w = right - x;
  }
  if (mode.includes('s')) h = clamp(start.box.h + dy, minH, 100 - start.box.y);
  if (mode.includes('n')) {
    const bottom = start.box.y + start.box.h;
    y = clamp(start.box.y + dy, 0, bottom - minH);
    h = bottom - y;
  }
  box = { x, y, w, h };
}

function resizeLocked(mode, dx, dy, start) {
  // Percentage height per percentage width for the locked pixel ratio.
  const rp = image.width / image.height / ratio;
  const minW = Math.max(
    (32 / start.rectWidth) * 100,
    (32 / start.rectHeight) * 100 * rp
  );
  const leftFixed = mode.includes('e');
  const topFixed = mode.includes('s');
  const maxWByX = leftFixed ? 100 - start.box.x : start.box.x + start.box.w;
  const maxWByY = topFixed
    ? (100 - start.box.y) / rp
    : (start.box.y + start.box.h) / rp;
  const maxW = Math.min(maxWByX, maxWByY);

  const candidates = [];
  if (mode.includes('e')) candidates.push(start.box.w + dx);
  if (mode.includes('w')) candidates.push(start.box.w - dx);
  if (mode.includes('s')) candidates.push((start.box.h + dy) / rp);
  if (mode.includes('n')) candidates.push((start.box.h - dy) / rp);
  const target = Math.max(...candidates, minW);
  const w = Math.min(Math.max(target, minW), Math.max(maxW, minW));
  const h = w * rp;
  const x = leftFixed ? start.box.x : start.box.x + start.box.w - w;
  const y = topFixed ? start.box.y : start.box.y + start.box.h - h;
  box = { x, y, w, h };
}

ratioGroup.addEventListener('click', (event) => {
  const button = event.target.closest('[data-ratio]');
  if (!button) return;
  $$('[data-ratio]', ratioGroup).forEach((entry) => {
    const active = entry === button;
    entry.classList.toggle('is-active', active);
    entry.setAttribute('aria-pressed', String(active));
  });
  fitRatio(Number(button.dataset.ratio));
});

quality.addEventListener('input', () => {
  qualityValue.textContent = `${quality.value}%`;
});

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
    fitRatio(0);
    $$('[data-ratio]', ratioGroup).forEach((entry) => {
      const active = Number(entry.dataset.ratio) === 0;
      entry.classList.toggle('is-active', active);
      entry.setAttribute('aria-pressed', String(active));
    });
    renderStage();
    statusEl.textContent = '';
    toast(`${file.name} loaded. Frame the crop area.`, 'success');
  } catch (error) {
    image = null;
    renderFileCard();
    renderStage();
    showError(error.message);
  }
}

attachDropzone(dropzone, input, addFile);

resetBtn.addEventListener('click', () => {
  if (!image) return;
  fitRatio(ratio);
  clearResult();
});
removeBtn.addEventListener('click', () => {
  if (image) URL.revokeObjectURL(image.url);
  image = null;
  boxEl = null;
  imgEl = null;
  clearResult();
  clearError();
  renderFileCard();
  stageEl.hidden = true;
  stageEl.innerHTML = '';
  statusEl.textContent = '';
});
list.addEventListener('click', (event) => {
  if (event.target.closest('[data-remove-file]')) removeBtn.click();
});

cropBtn.addEventListener('click', async () => {
  if (!image) return;
  clearError();
  const sx = Math.round((box.x / 100) * image.width);
  const sy = Math.round((box.y / 100) * image.height);
  const sw = Math.max(1, Math.round((box.w / 100) * image.width));
  const sh = Math.max(1, Math.round((box.h / 100) * image.height));
  if (sw < 2 || sh < 2) {
    showError('The crop area is too small. Make the frame bigger.');
    return;
  }

  clearResult();
  statusEl.textContent = 'Cropping…';
  try {
    const canvas = document.createElement('canvas');
    canvas.width = sw;
    canvas.height = sh;
    const context = canvas.getContext('2d');
    const chosen = formatSelect.value;
    const type =
      chosen === 'keep'
        ? /^image\/(jpeg|png|webp)$/.test(image.file.type)
          ? image.file.type
          : 'image/jpeg'
        : chosen;
    if (type === 'image/jpeg') {
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, sw, sh);
    }
    context.drawImage(image.img, sx, sy, sw, sh, 0, 0, sw, sh);
    const blob = await canvasToBlob(canvas, type, type === 'image/png' ? undefined : Number(quality.value) / 100);
    const extension = blob.type === 'image/webp' ? 'webp' : blob.type === 'image/png' ? 'png' : 'jpg';
    const name = `${fileBaseName(image.file.name)}-cropped-${sw}x${sh}.${extension}`;
    lastResult = { blob, name, width: sw, height: sh };
    previewUrl = URL.createObjectURL(blob);
    downloadBlob(blob, name);
    renderResult();
    statusEl.textContent = `Cropped to ${sw}×${sh} px.`;
    toast('Cropped image downloaded.', 'success');
    resultEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } catch (error) {
    console.error(error);
    showError(`Cropping failed: ${error.message || 'unknown error'}.`);
    toast('Cropping failed. See the message above.', 'error', 5000);
    statusEl.textContent = '';
  }
});

function renderResult() {
  const result = lastResult;
  if (!result) return;
  resultEl.innerHTML = `<div class="panel">
    <div class="result-grid result-grid--four" style="margin-bottom:14px">
      <div class="stat stat--accent"><span class="stat-label">Output size</span><span class="stat-value">${formatBytes(
        result.blob.size
      )}</span></div>
      <div class="stat"><span class="stat-label">Crop size</span><span class="stat-value" style="font-size:17px">${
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
    <div class="image-stage" style="margin-bottom:14px"><img src="${previewUrl}" alt="Cropped result preview" width="${
    result.width
  }" height="${result.height}"></div>
    <div class="result-actions" style="margin-top:0">
      <button type="button" class="btn btn-primary" data-download>Download again</button>
    </div>
    <p class="result-note">The cropped region was redrawn at its native pixel size. If you chose JPG or WebP, the new file was encoded once at the quality above.</p>
  </div>`;
  resultEl.hidden = false;
  resultEl.querySelector('[data-download]')?.addEventListener('click', () => {
    if (lastResult) downloadBlob(lastResult.blob, lastResult.name);
  });
}
