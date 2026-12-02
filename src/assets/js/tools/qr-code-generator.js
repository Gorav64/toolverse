import { $, debounce, downloadBlob, downloadTextFile, loadScriptOnce, toast } from '../ui.js';

const contentEl = $('[data-content]');
const countEl = $('[data-count]');
const sizeEl = $('[data-size]');
const ecEl = $('[data-ec]');
const marginEl = $('[data-margin]');
const darkEl = $('[data-dark]');
const lightEl = $('[data-light]');
const canvas = $('[data-canvas]');
const statusEl = $('[data-status]');
const pngBtn = $('[data-download-png]');
const svgBtn = $('[data-download-svg]');

let currentCode = null;

async function ensureLibrary() {
  if (window.qrcode) return;
  await loadScriptOnce('/assets/vendor/qrcode.js');
  if (!window.qrcode) throw new Error('The QR library could not be initialised.');
}

function clearCanvas(message) {
  currentCode = null;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  statusEl.textContent = message;
}

function renderSvg(code, total, dark, light) {
  const count = code.getModuleCount();
  const margin = Number(marginEl.value);
  let path = '';
  for (let row = 0; row < count; row += 1) {
    for (let col = 0; col < count; col += 1) {
      if (code.isDark(row, col)) {
        path += `M${col + margin} ${row + margin}h1v1h-1z`;
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${total * 8}" height="${total * 8}" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="${light}"/><path d="${path}" fill="${dark}"/></svg>`;
}

function paint(code) {
  const count = code.getModuleCount();
  const margin = Number(marginEl.value);
  const total = count + margin * 2;
  const target = Number(sizeEl.value);
  const scale = Math.max(2, Math.floor(target / total));
  canvas.width = total * scale;
  canvas.height = total * scale;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = lightEl.value;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = darkEl.value;
  for (let row = 0; row < count; row += 1) {
    for (let col = 0; col < count; col += 1) {
      if (code.isDark(row, col)) {
        ctx.fillRect((col + margin) * scale, (row + margin) * scale, scale, scale);
      }
    }
  }
  currentCode = code;
  statusEl.textContent = `${count} × ${count} modules · ${contentEl.value.length} characters · ${ecEl.options[ecEl.selectedIndex].text}`;
}

const generate = debounce(async () => {
  const text = contentEl.value;
  countEl.textContent = `${text.length} characters — shorter content scans more reliably.`;
  if (!text.trim()) {
    clearCanvas('Enter content above to generate a code.');
    return;
  }
  try {
    await ensureLibrary();
    const code = window.qrcode(0, ecEl.value);
    code.addData(text);
    code.make();
    paint(code);
  } catch (error) {
    console.warn(error);
    currentCode = null;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    statusEl.textContent =
      error && error.message && error.message.includes('library')
        ? 'The QR library failed to load. Check your connection and reload.'
        : 'This content is too long for one QR code at the selected error-correction level. Shorten it or lower the level.';
  }
}, 220);

contentEl.addEventListener('input', generate);
[ecEl, marginEl, sizeEl, darkEl, lightEl].forEach((control) => {
  control.addEventListener('input', () => {
    if (currentCode) paint(currentCode);
  });
});

pngBtn.addEventListener('click', () => {
  if (!currentCode) {
    toast('Add some content first.', 'warn');
    return;
  }
  canvas.toBlob((blob) => {
    if (!blob) {
      toast('PNG export failed.', 'error');
      return;
    }
    downloadBlob(blob, `toolverse-qr-${sizeEl.value}.png`);
    toast('PNG downloaded.', 'success');
  }, 'image/png');
});

svgBtn.addEventListener('click', () => {
  if (!currentCode) {
    toast('Add some content first.', 'warn');
    return;
  }
  const total = currentCode.getModuleCount() + Number(marginEl.value) * 2;
  const svg = renderSvg(currentCode, total, darkEl.value, lightEl.value);
  downloadTextFile(svg, 'toolverse-qr.svg', 'image/svg+xml;charset=utf-8');
  toast('SVG downloaded.', 'success');
});

generate();
