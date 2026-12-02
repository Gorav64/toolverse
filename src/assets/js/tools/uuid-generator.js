import { $, bindCopy, downloadTextFile, toast } from '../ui.js';

const countEl = $('[data-count]');
const upperEl = $('[data-upper]');
const noHyphensEl = $('[data-no-hyphens]');
const bracesEl = $('[data-braces]');
const outputEl = $('[data-output]');
const generateBtn = $('[data-generate]');
const copyBtn = $('[data-copy]');
const downloadBtn = $('[data-download]');

function randomUuid() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  window.crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function formatUuid(uuid) {
  let value = uuid;
  if (noHyphensEl.checked) value = value.replaceAll('-', '');
  if (upperEl.checked) value = value.toUpperCase();
  if (bracesEl.checked) value = `{${value}}`;
  return value;
}

function generate() {
  const raw = Number.parseInt(countEl.value, 10);
  const count = Math.min(100, Math.max(1, Number.isFinite(raw) ? raw : 1));
  countEl.value = String(count);
  const values = Array.from({ length: count }, () => formatUuid(randomUuid()));
  outputEl.value = values.join('\n');
}

generateBtn.addEventListener('click', () => {
  generate();
  toast('New identifiers generated.', 'success', 2000);
});
countEl.addEventListener('change', generate);
[upperEl, noHyphensEl, bracesEl].forEach((el) => el.addEventListener('change', generate));

bindCopy(copyBtn, () => outputEl.value);
downloadBtn.addEventListener('click', () => {
  if (!outputEl.value) {
    toast('Generate some identifiers first.', 'warn');
    return;
  }
  downloadTextFile(outputEl.value, 'toolverse-uuids.txt');
});

generate();
