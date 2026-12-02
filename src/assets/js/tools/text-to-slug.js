import { $, $$, bindCopy, toast } from '../ui.js';

const input = $('[data-input]');
const output = $('[data-output]');
const sepGroup = $('[data-sep-group]');
const stopWordsCheckbox = $('[data-stop]');
const ampCheckbox = $('[data-amp]');
const maxInput = $('[data-max]');
const copyBtn = $('[data-copy]');
const clearBtn = $('[data-clear]');

const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'but', 'by', 'for', 'from', 'has', 'have', 'he', 'her',
  'his', 'how', 'i', 'in', 'is', 'it', 'its', 'of', 'on', 'or', 'our', 'she', 'that', 'the', 'their',
  'them', 'they', 'this', 'to', 'was', 'we', 'were', 'what', 'when', 'where', 'which', 'who', 'will',
  'with', 'you', 'your',
]);

let separator = '-';

function slugify(value) {
  let text = value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  if (ampCheckbox.checked) text = text.replace(/&/g, ' and ');
  text = text.replace(/['’]/g, '');
  let words = text
    .split(/[^\p{L}\p{N}]+/u)
    .map((word) => word.toLocaleLowerCase())
    .filter(Boolean);
  if (stopWordsCheckbox.checked) {
    const filtered = words.filter((word) => !STOP_WORDS.has(word));
    if (filtered.length) words = filtered;
  }
  let slug = words.join(separator);
  const max = Math.max(0, Number(maxInput.value) || 0);
  if (max && slug.length > max) {
    slug = slug.slice(0, max);
    const cut = slug.lastIndexOf(separator);
    if (cut > max * 0.5) slug = slug.slice(0, cut);
    slug = slug.replace(new RegExp(`^\\${separator}+|\\${separator}+$`, 'g'), '');
  }
  return slug;
}

function update() {
  const slug = slugify(input.value);
  output.textContent = slug || 'your-slug-appears-here';
  output.style.color = slug ? '' : 'var(--dim)';
}

sepGroup.addEventListener('click', (event) => {
  const button = event.target.closest('[data-sep]');
  if (!button) return;
  separator = button.dataset.sep;
  $$('[data-sep]', sepGroup).forEach((entry) => {
    const active = entry === button;
    entry.classList.toggle('is-active', active);
    entry.setAttribute('aria-pressed', String(active));
  });
  update();
});
[stopWordsCheckbox, ampCheckbox, maxInput].forEach((el) => el.addEventListener('input', update));
stopWordsCheckbox.addEventListener('change', update);
ampCheckbox.addEventListener('change', update);
input.addEventListener('input', update);
clearBtn.addEventListener('click', () => {
  input.value = '';
  input.focus();
  update();
});
bindCopy(copyBtn, () => {
  const value = output.textContent;
  if (!value || value === 'your-slug-appears-here') {
    toast('Type something first to generate a slug.', 'warn');
    return '';
  }
  return value;
});

update();
