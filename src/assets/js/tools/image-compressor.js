import {
  $,
  attachDropzone,
  canvasToBlob,
  downloadBlob,
  fileBaseName,
  formatBytes,
  loadImageElement,
  setBusy,
  toast,
  zipBlobs,
} from '../ui.js';

const dropzone = $('[data-dropzone]');
const input = $('[data-file-input]');
const list = $('[data-file-list]');
const listHead = $('[data-list-head]');
const countEl = $('[data-count]');
const controls = $('[data-controls]');
const quality = $('[data-quality]');
const qualityValue = $('[data-quality-value]');
const maxWidthSelect = $('[data-max-width]');
const formatSelect = $('[data-format]');
const compressBtn = $('[data-compress]');
const clearBtn = $('[data-clear]');
const statusEl = $('[data-status]');
const progress = $('[data-progress]');
const progressBar = $('[data-progress-bar]');
const errorEl = $('[data-error]');
const errorText = $('[data-error-text]');
const resultEl = $('[data-result]');
const loadingEl = $('[data-loading]');

let files = [];
let nextId = 1;
let results = [];
let previewUrls = [];

function showError(message) {
  errorText.textContent = message;
  errorEl.hidden = false;
}
function clearError() {
  errorEl.hidden = true;
  errorText.textContent = '';
}
function revokeResults() {
  previewUrls.forEach((url) => URL.revokeObjectURL(url));
  previewUrls = [];
  results = [];
  resultEl.hidden = true;
  resultEl.innerHTML = '';
}

function render() {
  list.innerHTML = files
    .map(
      (item) => `<div class="file-item" data-id="${item.id}">
      <span class="file-thumb"><img src="${item.url}" alt="" loading="lazy" width="44" height="44"></span>
      <span class="file-info">
        <span class="file-name" title="${item.file.name.replace(/&/g, '&amp;').replace(/</g, '&lt;')}">${item.file.name
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')}</span>
        <span class="file-meta">${formatBytes(item.file.size)} · ${item.width}×${item.height} px · ${
          item.file.type.replace('image/', '').toUpperCase() || 'IMAGE'
        }</span>
      </span>
      <span class="file-actions">
        <button type="button" class="icon-btn" data-remove aria-label="Remove image"><svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg></button>
      </span>
    </div>`
    )
    .join('');
  listHead.hidden = files.length === 0;
  controls.hidden = files.length === 0;
  const total = files.reduce((sum, item) => sum + item.file.size, 0);
  countEl.textContent = `${files.length} ${files.length === 1 ? 'image' : 'images'} · ${formatBytes(total)} total`;
}

async function addFiles(incoming) {
  const supported = incoming.filter(
    (file) =>
      /^image\/(jpeg|png|webp|gif|bmp)$/.test(file.type) || /\.(jpe?g|png|webp|gif|bmp)$/i.test(file.name)
  );
  const skipped = incoming.length - supported.length;
  if (skipped > 0) toast(`${skipped} unsupported ${skipped === 1 ? 'file was' : 'files were'} skipped.`, 'warn');
  if (!supported.length) {
    if (!skipped) showError('Choose JPG, PNG, WebP, GIF or BMP images.');
    return;
  }

  clearError();
  revokeResults();
  loadingEl.hidden = false;
  const failures = [];
  try {
    for (const file of supported) {
      try {
        const { img, url } = await loadImageElement(file);
        files.push({ id: nextId++, file, url, width: img.naturalWidth, height: img.naturalHeight });
      } catch (error) {
        failures.push(file.name);
      }
    }
  } finally {
    loadingEl.hidden = true;
    render();
  }
  if (failures.length) showError(`Could not read: ${failures.join(', ')}.`);
}

attachDropzone(dropzone, input, addFiles);

list.addEventListener('click', (event) => {
  const button = event.target.closest('[data-remove]');
  if (!button) return;
  const card = button.closest('[data-id]');
  const index = files.findIndex((entry) => String(entry.id) === card?.dataset.id);
  if (index < 0) return;
  URL.revokeObjectURL(files[index].url);
  files.splice(index, 1);
  revokeResults();
  render();
});

clearBtn.addEventListener('click', () => {
  files.forEach((item) => URL.revokeObjectURL(item.url));
  files = [];
  revokeResults();
  clearError();
  render();
  statusEl.textContent = '';
});

quality.addEventListener('input', () => {
  qualityValue.textContent = `${quality.value}%`;
});

compressBtn.addEventListener('click', async () => {
  if (!files.length) return;
  clearError();
  setBusy(compressBtn, true);
  revokeResults();
  progress.hidden = false;
  const qualityValueNumber = Number(quality.value) / 100;
  const maxWidth = Number(maxWidthSelect.value);
  const formatChoice = formatSelect.value;

  try {
    for (let index = 0; index < files.length; index += 1) {
      const item = files[index];
      statusEl.textContent = `Compressing ${index + 1} of ${files.length} — ${item.file.name}`;
      progressBar.style.width = `${(index / files.length) * 100}%`;

      const { img, url } = await loadImageElement(item.file);
      const scale = maxWidth > 0 ? Math.min(1, maxWidth / img.naturalWidth) : 1;
      const targetType =
        formatChoice === 'keep'
          ? /^image\/(jpeg|png|webp)$/.test(item.file.type)
            ? item.file.type
            : 'image/jpeg'
          : formatChoice;

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const context = canvas.getContext('2d');
      context.imageSmoothingQuality = 'high';
      if (targetType === 'image/jpeg') {
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, canvas.width, canvas.height);
      }
      context.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);

      const blob = await canvasToBlob(
        canvas,
        targetType,
        targetType === 'image/png' ? undefined : qualityValueNumber
      );
      const extension = blob.type === 'image/webp' ? 'webp' : blob.type === 'image/png' ? 'png' : 'jpg';
      const preview = URL.createObjectURL(blob);
      previewUrls.push(preview);
      results.push({
        name: `${fileBaseName(item.file.name)}-compressed.${extension}`,
        originalName: item.file.name,
        originalSize: item.file.size,
        blob,
        preview,
        width: canvas.width,
        height: canvas.height,
      });
      progressBar.style.width = `${((index + 1) / files.length) * 100}%`;
      await new Promise((resolve) => setTimeout(resolve, 0));
    }

    renderResults();
    const before = results.reduce((sum, item) => sum + item.originalSize, 0);
    const after = results.reduce((sum, item) => sum + item.blob.size, 0);
    const percent = before ? Math.round(((before - after) / before) * 100) : 0;
    statusEl.textContent =
      percent > 0
        ? `Saved ${formatBytes(before - after)} (${percent}% smaller) across ${results.length} images.`
        : 'The new files are not smaller — try lower quality, a smaller width or JPG output.';
    toast(
      percent > 0 ? `Images compressed — ${percent}% smaller.` : 'Compression finished, but the files did not shrink.',
      percent > 0 ? 'success' : 'warn',
      5000
    );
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

function renderResults() {
  const before = results.reduce((sum, item) => sum + item.originalSize, 0);
  const after = results.reduce((sum, item) => sum + item.blob.size, 0);
  const percent = before ? Math.round(((before - after) / before) * 100) : 0;

  resultEl.innerHTML = `<div class="panel">
    <div class="result-grid result-grid--four" style="margin-bottom:14px">
      <div class="stat stat--accent"><span class="stat-label">Before</span><span class="stat-value">${formatBytes(
        before
      )}</span></div>
      <div class="stat"><span class="stat-label">After</span><span class="stat-value">${formatBytes(after)}</span></div>
      <div class="stat"><span class="stat-label">Saved</span><span class="stat-value" style="color:${
        percent > 0 ? 'var(--green)' : 'var(--amber)'
      }">${percent > 0 ? `${percent}%` : '0%'}</span></div>
      <div class="stat"><span class="stat-label">Images</span><span class="stat-value">${results.length}</span></div>
    </div>
    <div class="file-list-head" style="margin-bottom:10px">
      <span>Compressed previews</span>
      <button type="button" class="btn btn-secondary btn-sm" data-zip>Download all (ZIP)</button>
    </div>
    <div class="preview-grid">${results
      .map(
        (item, index) => `<figure class="preview-card">
        <a href="${item.preview}" target="_blank" rel="noopener" aria-label="Open ${item.originalName}"><img src="${
          item.preview
        }" alt="Compressed preview of ${item.originalName.replace(/"/g, '&quot;')}" loading="lazy" width="${
          item.width
        }" height="${item.height}"></a>
        <figcaption><span>${formatBytes(item.originalSize)} → ${formatBytes(
          item.blob.size
        )}</span><a href="${item.preview}" download="${item.name.replace(/"/g, '&quot;')}" aria-label="Download ${item.originalName.replace(
          /"/g,
          '&quot;'
        )}"><svg class="icon" aria-hidden="true"><use href="#i-download"></use></svg></a></figcaption>
      </figure>`
      )
      .join('')}</div>
    <p class="result-note">Preview images have already been compressed. Use the download icon on each card, or take everything as a ZIP.</p>
  </div>`;
  resultEl.hidden = false;

  resultEl.querySelector('[data-zip]')?.addEventListener('click', async (event) => {
    const button = event.currentTarget;
    setBusy(button, true);
    try {
      const zip = await zipBlobs(results.map(({ name, blob }) => ({ name, blob })));
      downloadBlob(zip, 'toolverse-compressed-images.zip');
      toast('Compressed images downloaded as a ZIP.', 'success');
    } catch (error) {
      toast(`The ZIP could not be created: ${error.message}`, 'error', 5000);
    } finally {
      setBusy(button, false);
    }
  });
}
