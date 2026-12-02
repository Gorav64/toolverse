import { $, $$, bindCopy, downloadTextFile, toast } from '../ui.js';

const input = $('[data-input]');
const output = $('[data-output]');
const modeGroup = $('[data-mode-group]');
const copyBtn = $('[data-copy]');
const downloadBtn = $('[data-download]');
const clearBtn = $('[data-clear]');

let mode = 'upper';

function splitWords(text) {
  return text
    .replace(/['’]/g, '')
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

function capitalize(word) {
  return word.charAt(0).toLocaleUpperCase() + word.slice(1).toLocaleLowerCase();
}

function convert(text, style) {
  if (!text) return '';
  switch (style) {
    case 'upper':
      return text.toLocaleUpperCase();
    case 'lower':
      return text.toLocaleLowerCase();
    case 'title':
      return text
        .toLocaleLowerCase()
        .replace(/(^|[\s([{'"“‘\-/])(\p{L})/gu, (match, prefix, letter) => prefix + letter.toLocaleUpperCase());
    case 'sentence': {
      const lower = text.toLocaleLowerCase();
      return lower.replace(/(^|[.!?…]\s+|\n\s*)(\p{L})/gu, (match, prefix, letter) => prefix + letter.toLocaleUpperCase());
    }
    case 'camel': {
      const words = splitWords(text).map((word) => word.toLocaleLowerCase());
      if (!words.length) return '';
      return words[0] + words.slice(1).map(capitalize).join('');
    }
    case 'snake':
      return splitWords(text).map((word) => word.toLocaleLowerCase()).join('_');
    case 'kebab':
      return splitWords(text).map((word) => word.toLocaleLowerCase()).join('-');
    default:
      return text;
  }
}

function update() {
  output.value = convert(input.value, mode);
}

modeGroup.addEventListener('click', (event) => {
  const button = event.target.closest('[data-mode]');
  if (!button) return;
  mode = button.dataset.mode;
  $$('[data-mode]', modeGroup).forEach((entry) => {
    const active = entry === button;
    entry.classList.toggle('is-active', active);
    entry.setAttribute('aria-pressed', String(active));
  });
  update();
  input.focus();
});

input.addEventListener('input', update);
clearBtn.addEventListener('click', () => {
  input.value = '';
  output.value = '';
  input.focus();
});
bindCopy(copyBtn, () => output.value);
downloadBtn.addEventListener('click', () => {
  if (!output.value) {
    toast('There is nothing to download yet.', 'warn');
    return;
  }
  downloadTextFile(output.value, `toolverse-${mode}-text.txt`);
});

update();
