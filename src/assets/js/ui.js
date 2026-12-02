/**
 * Shared browser helpers used by the tools. No dependencies.
 */

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

export function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

const toastIcons = {
  success: 'check',
  error: 'alert',
  warn: 'alert',
  info: 'info',
};

export function toast(message, type = 'info', duration = 3600) {
  const root = document.querySelector('[data-toast-root]');
  if (!root) return;
  const el = document.createElement('div');
  el.className = `toast toast--${type}`;
  el.setAttribute('role', 'status');
  el.innerHTML = `<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-${
    toastIcons[type] || 'info'
  }"></use></svg><span></span>`;
  el.querySelector('span').textContent = message;
  root.appendChild(el);
  const remove = () => {
    el.classList.add('is-leaving');
    window.setTimeout(() => el.remove(), 220);
  };
  window.setTimeout(remove, duration);
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB'];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const digits = value >= 100 ? 0 : value >= 10 ? 1 : 2;
  return `${value.toFixed(digits)} ${units[unit]}`;
}

export function formatNumber(value, maximumFractionDigits = 2) {
  if (!Number.isFinite(Number(value))) return '—';
  return new Intl.NumberFormat('en-US', { maximumFractionDigits }).format(Number(value));
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export function downloadTextFile(text, filename, type = 'text/plain;charset=utf-8') {
  downloadBlob(new Blob([text], { type }), filename);
}

export async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      /* fall through to the legacy path */
    }
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

export function bindCopy(button, getText) {
  if (!button) return;
  button.addEventListener('click', async () => {
    const text = typeof getText === 'function' ? getText() : getText;
    if (!text) {
      toast('There is nothing to copy yet.', 'warn');
      return;
    }
    const ok = await copyText(text);
    toast(ok ? 'Copied to clipboard.' : 'Copy failed — select the text and copy manually.', ok ? 'success' : 'error');
  });
}

export function setBusy(button, busy) {
  if (!button) return;
  button.classList.toggle('is-busy', Boolean(busy));
  button.disabled = Boolean(busy);
  button.setAttribute('aria-busy', String(Boolean(busy)));
}

export function debounce(fn, wait = 150) {
  let timer;
  return (...args) => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => fn(...args), wait);
  };
}

export function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve({ img, url });
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('That image could not be decoded. Try a JPG, PNG or WebP file.'));
    };
    img.src = url;
  });
}

export function canvasToBlob(canvas, type = 'image/png', quality = 0.9) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('The browser could not encode this image.'))),
      type,
      quality
    );
  });
}

export function downloadCanvas(canvas, filename, type = 'image/png', quality = 0.92) {
  return canvasToBlob(canvas, type, quality).then((blob) => {
    downloadBlob(blob, filename);
    return blob;
  });
}

/** Parse "1-3, 5, 8-10" into a page array. Throws with a human-readable message. */
export function parsePageRanges(input, max) {
  const value = String(input ?? '').trim();
  if (!value) return Array.from({ length: max }, (_, i) => i + 1);
  const pages = [];
  for (const raw of value.split(',')) {
    const token = raw.trim();
    if (!token) continue;
    const match = token.match(/^(\d+)(?:\s*[-–]\s*(\d+))?$/);
    if (!match) {
      throw new Error(`“${token}” is not a valid page or range. Use formats like 3 or 2-6.`);
    }
    const start = Number(match[1]);
    const end = match[2] ? Number(match[2]) : start;
    if (start < 1 || end < 1) throw new Error('Page numbers start at 1.');
    if (start > max || end > max) {
      throw new Error(`This PDF has ${max} page${max === 1 ? '' : 's'}, so “${token}” is out of range.`);
    }
    if (start > end) throw new Error(`“${token}” is reversed. Ranges must run from low to high.`);
    for (let page = start; page <= end; page += 1) pages.push(page);
  }
  if (!pages.length) throw new Error('Enter at least one page or range.');
  return pages;
}

export function attachDropzone(zone, input, onFiles) {
  if (!zone || !input) return;
  const openPicker = () => input.click();

  zone.addEventListener('click', (event) => {
    if (event.target.closest('button, a, input, label')) return;
    openPicker();
  });
  zone.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openPicker();
    }
  });

  let dragDepth = 0;
  zone.addEventListener('dragenter', (event) => {
    event.preventDefault();
    dragDepth += 1;
    zone.classList.add('is-drag');
  });
  zone.addEventListener('dragover', (event) => {
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
  });
  zone.addEventListener('dragleave', (event) => {
    event.preventDefault();
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0) zone.classList.remove('is-drag');
  });
  zone.addEventListener('drop', (event) => {
    event.preventDefault();
    dragDepth = 0;
    zone.classList.remove('is-drag');
    const files = event.dataTransfer?.files;
    if (files && files.length) onFiles([...files]);
  });

  input.addEventListener('change', () => {
    if (input.files && input.files.length) onFiles([...input.files]);
    input.value = '';
  });
}

const scriptCache = new Map();

export function loadScriptOnce(src) {
  if (scriptCache.has(src)) return scriptCache.get(src);
  const promise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`The required library could not be loaded (${src}).`));
    document.head.appendChild(script);
  });
  scriptCache.set(src, promise);
  return promise;
}

export async function loadPdfLib() {
  if (window.PDFLib) return window.PDFLib;
  await loadScriptOnce('/assets/vendor/pdf-lib.min.js');
  if (!window.PDFLib) throw new Error('The PDF library failed to initialise.');
  return window.PDFLib;
}

let pdfjsPromise;

export function loadPdfJs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import('/assets/vendor/pdfjs/pdf.min.mjs').then((module) => {
      module.GlobalWorkerOptions.workerSrc = '/assets/vendor/pdfjs/pdf.worker.min.mjs';
      return module;
    });
  }
  return pdfjsPromise;
}

let fflatePromise;

export function loadZip() {
  if (window.fflate) return Promise.resolve(window.fflate);
  if (!fflatePromise) {
    fflatePromise = loadScriptOnce('/assets/vendor/fflate.min.js').then(() => {
      if (!window.fflate) throw new Error('The ZIP library failed to initialise.');
      return window.fflate;
    });
  }
  return fflatePromise;
}

/** Bundle blobs into a ZIP at store level — fast and appropriate for already-compressed files. */
export async function zipBlobs(files) {
  const fflate = await loadZip();
  const entries = {};
  for (const file of files) {
    entries[file.name] = new Uint8Array(await file.blob.arrayBuffer());
  }
  const zipped = fflate.zipSync(entries, { level: 0 });
  return new Blob([zipped], { type: 'application/zip' });
}

export function fileBaseName(name = 'file') {
  return name.replace(/\.[^.]+$/, '') || 'file';
}

export function todayStamp() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
}

export function announce(element, message) {
  if (element) element.textContent = message;
}
