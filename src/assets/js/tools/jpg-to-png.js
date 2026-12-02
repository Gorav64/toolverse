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
const convertBtn = $('[data-convert]');
const clearBtn = $('[data-clear]');
const statusEl = $('[data-status]');
const progress = $('[data-progress]');
const progressBar = $('[data-progress-bar]');
const errorEl = $('[data-error]');
const errorText = $('[data-error-text]');
const resultEl = $('[data-result]');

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
function clearResults() {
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
      <span class="file-thumb"><img src="${item.url}" alt="" width="44" height="44" loading="lazy"></span>
      <span class="file-info">
        <span class="file-name">${item.file.name.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>
        <span class="file-meta">${formatBytes(item.file.size)} · ${item.width}×${item.height} px</span>
      </span>
      <span class="file-actions"><button type="button" class="icon-btn" data-remove aria-label="Remove image"><svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg></button></span>
    </div>`
    )
    .join('');
  listHead.hidden = files.length === 0;
  controls.hidden = files.length === 0;
  const total = files.reduce((sum, item) => sum + item.file.size, 0);
  countEl.textContent = `${files.length} ${files.length === 1 ? 'image' : 'images'} · ${formatBytes(total)}`;
}

async function addFiles(incoming) {
  const supported = incoming.filter(
    (file) => /^image\/jpeg$/.test(file.type) || /\.jpe?g$/i.test(file.name)
  );
  const skipped = incoming.length - supported.length;
  if (skipped > 0) toast(`${skipped} non-JPG ${skipped === 1 ? 'file was' : 'files were'} skipped.`, 'warn');
  if (!supported.length) {
    if (!skipped) showError('Choose JPG or JPEG images.');
    return;
  }
  clearError();
  clearResults();
  const failures = [];
  for (const file of supported) {
    try {
      const { img, url } = await loadImageElement(file);
      files.push({ id: nextId++, file, url, width: img.naturalWidth, height: img.naturalHeight });
    } catch {
      failures.push(file.name);
    }
  }
  render();
  if (failures.length) showError(`Could not read: ${failures.join(', ')}.`);
}

attachDropzone(dropzone, input, addFiles);

list.addEventListener('click', (event) => {
  const button = event.target.closest('[data-remove]');
  if (!button) return;
  const card = button.closest('[data-id]');
  const index = files.findIndex((item) => String(item.id) === card?.dataset.id);
  if (index < 0) return;
  URL.revokeObjectURL(files[index].url);
  files.splice(index, 1);
  clearResults();
  render();
});

clearBtn.addEventListener('click', () => {
  files.forEach((item) => URL.revokeObjectURL(item.url));
  files = [];
  clearResults();
  clearError();
  render();
  statusEl.textContent = '';
});

convertBtn.addEventListener('click', async () => {
  if (!files.length) return;
  clearError();
  clearResults();
  setBusy(convertBtn, true);
  progress.hidden = false;

  try {
    for (let index = 0; index < files.length; index += 1) {
      const item = files[index];
      statusEl.textContent = `Converting ${index + 1} of ${files.length}…`;
      progressBar.style.width = `${(index / files.length) * 100}%`;
      const { img, url } = await loadImageElement(item.file);
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      canvas.getContext('2d').drawImage(img, 0, 0);
      URL.revokeObjectURL(url);
      const blob = await canvasToBlob(canvas, 'image/png');
      const preview = URL.createObjectURL(blob);
      previewUrls.push(preview);
      results.push({
        name: `${fileBaseName(item.file.name)}.png`,
        originalName: item.file.name,
        originalSize: item.file.size,
        blob,
        preview,
      });
      progressBar.style.width = `${((index + 1) / files.length) * 100}%`;
      await new Promise((resolve) => setTimeout(resolve, 0));
    }

    const base = results.length === 1 ? results[0].name : 'toolverse-jpg-to-png.zip';
    if (results.length === 1) {
      downloadBlob(results[0].blob, base);
    } else {
      const zip = await zipBlobs(results.map(({ name, blob }) => ({ name, blob })));
      downloadBlob(zip, base);
    }
    renderResults();
    statusEl.textContent = `${results.length} ${results.length === 1 ? 'image' : 'images'} converted to PNG.`;
    toast(results.length === 1 ? 'PNG downloaded.' : 'PNGs downloaded as a ZIP.', 'success');
    resultEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } catch (error) {
    console.error(error);
    showError(`Conversion failed: ${error.message || 'unknown error'}.`);
    toast('Conversion failed. See the message above.', 'error', 5000);
    statusEl.textContent = '';
  } finally {
    setBusy(convertBtn, false);
    progress.hidden = true;
    progressBar.style.width = '0%';
  }
});

function renderResults() {
  resultEl.innerHTML = `<div class="panel">
    <div class="file-list-head" style="margin-bottom:10px">
      <span>${results.length} PNG ${results.length === 1 ? 'file' : 'files'} ready</span>
      ${
        results.length > 1
          ? '<button type="button" class="btn btn-secondary btn-sm" data-zip>Download all (ZIP)</button>'
          : ''
      }
    </div>
    <div class="preview-grid">${results
      .map(
        (item) => `<figure class="preview-card">
        <a href="${item.preview}" target="_blank" rel="noopener" aria-label="Open converted ${item.originalName}"><img src="${item.preview}" alt="PNG preview of ${item.originalName.replace(/"/g, '&quot;')}" loading="lazy"></a>
        <figcaption><span>${formatBytes(item.blob.size)}</span><a href="${item.preview}" download="${item.name.replace(
          /"/g,
          '&quot;'
        )}" aria-label="Download PNG"><svg class="icon" aria-hidden="true"><use href="#i-download"></use></svg></a></figcaption>
      </figure>`
      )
      .join('')}</div>
    <p class="result-note">PNG files are lossless. They are often larger than the source JPG, especially for photos.</p>
  </div>`;
  resultEl.hidden = false;
  resultEl.querySelector('[data-zip]')?.addEventListener('click', async (event) => {
    const button = event.currentTarget;
    setBusy(button, true);
    try {
      const zip = await zipBlobs(results.map(({ name, blob }) => ({ name, blob })));
      downloadBlob(zip, 'toolverse-jpg-to-png.zip');
      toast('PNG files downloaded as a ZIP.', 'success');
    } catch (error) {
      toast(`The ZIP could not be created: ${error.message}`, 'error', 5000);
    } finally {
      setBusy(button, false);
    }
  });
}
