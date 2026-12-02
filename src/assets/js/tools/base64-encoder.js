import { $, bindCopy, debounce, downloadTextFile, formatBytes, toast } from '../ui.js';

const modeEl = $('[data-mode]');
const inputEl = $('[data-input]');
const outputEl = $('[data-output]');
const urlSafeEl = $('[data-urlsafe]');
const wrapEl = $('[data-wrap]');
const fileEl = $('[data-file]');
const fileNote = $('[data-file-note]');
const errorEl = $('[data-error]');
const errorText = $('[data-error-text]');
const uriField = $('[data-uri-field]');
const uriEl = $('[data-uri]');
const uriNote = $('[data-uri-note]');
const runBtn = $('[data-run]');
const copyBtn = $('[data-copy]');
const downloadBtn = $('[data-download]');
const clearBtn = $('[data-clear]');

let selectedFile = null;

function bytesToBase64(bytes) {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToBytes(text) {
  const binary = atob(text);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function wrapLines(text) {
  if (!wrapEl.checked) return text;
  return text.match(/.{1,76}/g)?.join('\n') || text;
}

function showError(message) {
  if (!message) {
    errorEl.hidden = true;
    errorText.textContent = '';
    return;
  }
  errorText.textContent = message;
  errorEl.hidden = false;
}

function setResult(text) {
  outputEl.value = text;
  uriField.hidden = true;
}

function encodeText() {
  const bytes = new TextEncoder().encode(inputEl.value);
  let result = bytesToBase64(bytes);
  if (urlSafeEl.checked) result = result.replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
  return wrapLines(result);
}

function decodeText() {
  let cleaned = inputEl.value.replace(/\s+/g, '');
  if (!cleaned) return { empty: true };
  if (urlSafeEl.checked) cleaned = cleaned.replaceAll('-', '+').replaceAll('_', '/');
  const padding = cleaned.length % 4;
  if (padding === 1) return { error: 'This is not valid Base64: the length is off by one character.' };
  if (padding) cleaned += '='.repeat(4 - padding);
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(cleaned)) {
    return { error: 'This is not valid Base64. Remove spaces, quotes or other characters outside the alphabet.' };
  }
  try {
    const bytes = base64ToBytes(cleaned);
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    return { text };
  } catch {
    return { error: 'The bytes decoded correctly but are not valid UTF-8 — this is likely binary data, not text.' };
  }
}

function convert() {
  showError('');
  if (modeEl.value === 'decode') {
    const result = decodeText();
    if (result.empty) return setResult('');
    if (result.error) {
      setResult('');
      showError(result.error);
      return;
    }
    setResult(result.text);
    return;
  }
  if (selectedFile) return;
  setResult(encodeText());
}

async function handleFile(file) {
  selectedFile = file;
  modeEl.value = 'encode';
  uriField.hidden = true;
  showError('');
  try {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    let base64 = bytesToBase64(bytes);
    if (urlSafeEl.checked) base64 = base64.replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
    outputEl.value = wrapLines(base64);
    const mime = file.type || 'application/octet-stream';
    uriEl.value = `data:${mime};base64,${bytesToBase64(bytes)}`;
    uriField.hidden = false;
    uriNote.textContent = `${mime} · ${formatBytes(file.size)} — paste into CSS or HTML for small assets only.`;
    fileNote.textContent = `Hashing file bytes: ${file.name} (${formatBytes(file.size)}). Type in the box to switch back to text.`;
  } catch {
    showError('The file could not be read. Try a smaller file.');
  }
}

fileEl.addEventListener('change', () => {
  const file = fileEl.files && fileEl.files[0];
  if (file) handleFile(file);
  fileEl.value = '';
});

inputEl.addEventListener('input', () => {
  if (selectedFile) {
    selectedFile = null;
    uriField.hidden = true;
    fileNote.textContent = 'No file selected — using the text above. Nothing is uploaded.';
  }
  convert();
});

modeEl.addEventListener('change', () => {
  selectedFile = null;
  uriField.hidden = true;
  outputEl.value = '';
  fileNote.textContent = 'Files are read locally and never uploaded.';
  convert();
});

[urlSafeEl, wrapEl].forEach((el) => el.addEventListener('change', convert));
runBtn.addEventListener('click', convert);

bindCopy(copyBtn, () => outputEl.value);
downloadBtn.addEventListener('click', () => {
  if (!outputEl.value) {
    toast('There is no output to download yet.', 'warn');
    return;
  }
  downloadTextFile(outputEl.value, `toolverse-base64-${modeEl.value}.txt`);
});
clearBtn.addEventListener('click', () => {
  inputEl.value = '';
  outputEl.value = '';
  uriField.hidden = true;
  selectedFile = null;
  showError('');
  fileNote.textContent = 'No file selected — using the text above. Nothing is uploaded.';
});

convert();
