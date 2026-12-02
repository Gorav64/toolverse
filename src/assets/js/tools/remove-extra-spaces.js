import { $, $$, bindCopy, downloadTextFile, formatNumber, toast } from '../ui.js';

const input = $('[data-input]');
const output = $('[data-output]');
const stats = $('[data-stats]');
const copyBtn = $('[data-copy]');
const downloadBtn = $('[data-download]');
const clearBtn = $('[data-clear]');
const options = $$('[data-opt]');

function clean(text) {
  const enabled = Object.fromEntries(options.map((option) => [option.dataset.opt, option.checked]));
  let result = text.replace(/\r\n?/g, '\n');

  if (enabled.tabs) result = result.replace(/\t/g, ' ');
  if (enabled.breaks) {
    result = result.replace(/\s*\n+\s*/g, ' ');
  } else if (enabled.lines) {
    result = result
      .split('\n')
      .map((line) => line.replace(/^[ \u00a0]+|[ \u00a0]+$/g, ''))
      .join('\n');
  }
  if (enabled.spaces) {
    result = result
      .split('\n')
      .map((line) => line.replace(/[ \u00a0]{2,}/g, ' '))
      .join('\n');
  }
  if (enabled.blank && !enabled.breaks) result = result.replace(/\n{3,}/g, '\n\n');
  return result.replace(/^\s+|\s+$/g, '');
}

function update() {
  const cleaned = clean(input.value);
  output.value = cleaned;
  const saved = [...input.value].length - [...cleaned].length;
  stats.textContent = input.value
    ? saved > 0
      ? `${formatNumber(saved, 0)} characters removed (${Math.round((saved / Math.max(1, [...input.value].length)) * 100)}% shorter).`
      : 'Nothing to remove — the text is already tidy.'
    : 'Cleaning runs as you type. Characters saved will appear here.';
}

input.addEventListener('input', update);
options.forEach((option) => option.addEventListener('change', update));
clearBtn.addEventListener('click', () => {
  input.value = '';
  output.value = '';
  input.focus();
  update();
});
bindCopy(copyBtn, () => output.value);
downloadBtn.addEventListener('click', () => {
  if (!output.value) {
    toast('There is nothing to download yet.', 'warn');
    return;
  }
  downloadTextFile(output.value, 'toolverse-cleaned-text.txt');
});

update();
