import { $, bindCopy, debounce, downloadTextFile, formatBytes, toast } from '../ui.js';

const input = $('[data-input]');
const output = $('[data-output]');
const indentSelect = $('[data-indent]');
const sizeEl = $('[data-size]');
const validEl = $('[data-valid]');
const validText = $('[data-valid-text]');
const errorEl = $('[data-error]');
const errorText = $('[data-error-text]');
const formatBtn = $('[data-format]');
const minifyBtn = $('[data-minify]');
const copyBtn = $('[data-copy]');
const downloadBtn = $('[data-download]');
const clearBtn = $('[data-clear]');

function indentValue() {
  return indentSelect.value === 'tab' ? '\t' : Number(indentSelect.value);
}

function lineColumnOf(text, position) {
  const before = text.slice(0, position);
  const line = before.split('\n').length;
  const column = position - before.lastIndexOf('\n');
  return { line, column };
}

function describeError(text, error) {
  const message = String(error.message || 'Invalid JSON.');
  const positionMatch = message.match(/position\s+(\d+)/i);
  if (positionMatch) {
    const { line, column } = lineColumnOf(text, Number(positionMatch[1]));
    return `${message} (line ${line}, column ${column})`;
  }
  return message;
}

function parseInput() {
  const text = input.value;
  if (!text.trim()) return { empty: true };
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch (error) {
    return { ok: false, message: describeError(text, error) };
  }
}

function updateNotices(parsed) {
  validEl.hidden = true;
  errorEl.hidden = true;
  if (parsed.empty) return;
  if (parsed.ok) {
    validText.textContent = `Valid JSON. Parsed as ${Array.isArray(parsed.value) ? 'an array' : typeof parsed.value}.`;
    validEl.hidden = false;
  } else {
    errorText.textContent = parsed.message;
    errorEl.hidden = false;
  }
}

function updateSize() {
  if (!output.value) {
    sizeEl.textContent = '—';
    return;
  }
  const bytes = new TextEncoder().encode(output.value).length;
  sizeEl.textContent = `${output.value.length.toLocaleString('en-US')} characters · ${formatBytes(bytes)}`;
}

function render(parsed, mode) {
  if (parsed.empty) {
    output.value = '';
    updateSize();
    return false;
  }
  if (!parsed.ok) {
    output.value = '';
    updateSize();
    return false;
  }
  output.value =
    mode === 'minify' ? JSON.stringify(parsed.value) : JSON.stringify(parsed.value, null, indentValue());
  updateSize();
  return true;
}

function run(mode) {
  const parsed = parseInput();
  updateNotices(parsed);
  if (!render(parsed, mode) && !parsed.empty) {
    toast('Fix the JSON error before formatting.', 'warn');
  }
}

input.addEventListener(
  'input',
  debounce(() => {
    const parsed = parseInput();
    updateNotices(parsed);
  }, 150)
);

formatBtn.addEventListener('click', () => run('format'));
minifyBtn.addEventListener('click', () => run('minify'));
indentSelect.addEventListener('change', () => {
  if (output.value && parseInput().ok) run('format');
});

bindCopy(copyBtn, () => output.value);
downloadBtn.addEventListener('click', () => {
  if (!output.value) {
    toast('There is no output to download yet.', 'warn');
    return;
  }
  downloadTextFile(output.value, 'toolverse.json', 'application/json;charset=utf-8');
});

clearBtn.addEventListener('click', () => {
  input.value = '';
  output.value = '';
  validEl.hidden = true;
  errorEl.hidden = true;
  updateSize();
  input.focus();
});
