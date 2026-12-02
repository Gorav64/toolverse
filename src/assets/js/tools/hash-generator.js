import { $, $$, debounce, formatBytes, toast } from '../ui.js';

const inputEl = $('[data-input]');
const fileEl = $('[data-file]');
const fileNote = $('[data-file-note]');
const outputs = Object.fromEntries(
  $$('[data-out]').map((el) => [el.dataset.out, el])
);

const ALGORITHMS = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'];
let selectedFile = null;

function toHex(buffer) {
  return [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function reset() {
  ALGORITHMS.forEach((name) => {
    const el = outputs[name.toLowerCase()];
    if (el) el.textContent = '—';
  });
}

async function hash(bytes) {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error('Web Crypto is not available in this browser context.');
  }
  for (const name of ALGORITHMS) {
    const digest = await window.crypto.subtle.digest(name, bytes);
    const el = outputs[name.toLowerCase()];
    if (el) el.textContent = toHex(digest);
  }
}

const runTextHash = debounce(async () => {
  if (selectedFile) return;
  const text = inputEl.value;
  if (!text) {
    reset();
    return;
  }
  try {
    await hash(new TextEncoder().encode(text));
  } catch (error) {
    console.warn(error);
    reset();
    fileNote.textContent = error.message || 'Hashing failed in this browser.';
  }
}, 200);

inputEl.addEventListener('input', () => {
  if (selectedFile) {
    selectedFile = null;
    fileNote.textContent = 'No file selected — hashing the text above. Files are read locally and never uploaded.';
  }
  runTextHash();
});

fileEl.addEventListener('change', async () => {
  const file = fileEl.files && fileEl.files[0];
  fileEl.value = '';
  if (!file) return;
  selectedFile = file;
  fileNote.textContent = `Hashing ${file.name} (${formatBytes(file.size)}). Type in the text box to switch back to text.`;
  try {
    const buffer = await file.arrayBuffer();
    await hash(new Uint8Array(buffer));
  } catch (error) {
    console.warn(error);
    reset();
    fileNote.textContent = 'The file could not be hashed — it may be too large for available memory.';
  }
});

$$('[data-copy-hash]').forEach((button) => {
  button.addEventListener('click', async () => {
    const key = button.dataset.copyHash;
    const el = outputs[key];
    if (!el || el.textContent === '—') {
      toast('Nothing to copy yet.', 'warn');
      return;
    }
    try {
      await navigator.clipboard.writeText(el.textContent);
      toast('Digest copied.', 'success');
    } catch {
      toast('Copy failed — select the digest and copy manually.', 'error');
    }
  });
});

reset();
