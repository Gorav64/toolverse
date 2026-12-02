import { $, $$, bindCopy, toast } from '../ui.js';

const output = $('[data-output]');
const lengthInput = $('[data-length]');
const lengthValue = $('[data-length-value]');
const lengthStat = $('[data-length-stat]');
const strengthEl = $('[data-strength]');
const entropyEl = $('[data-entropy]');
const statusEl = $('[data-status]');
const generateBtn = $('[data-generate]');
const copyBtn = $('[data-copy]');
const options = $$('[data-opt]');

const SETS = {
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.?/|~',
};
const SIMILAR = /[0O1lI]/g;

function randomInt(max) {
  const range = 0x100000000;
  const limit = range - (range % max);
  const buffer = new Uint32Array(1);
  let value;
  do {
    crypto.getRandomValues(buffer);
    value = buffer[0];
  } while (value >= limit);
  return value % max;
}

function activePool() {
  const excludeSimilar = options.find((option) => option.dataset.opt === 'similar').checked;
  const sets = options
    .filter((option) => option.dataset.opt !== 'similar' && option.checked)
    .map((option) => {
      const chars = SETS[option.dataset.opt] || '';
      return excludeSimilar ? chars.replace(SIMILAR, '') : chars;
    })
    .filter(Boolean);
  return { sets, excludeSimilar };
}

function shuffle(list) {
  for (let index = list.length - 1; index > 0; index -= 1) {
    const swap = randomInt(index + 1);
    [list[index], list[swap]] = [list[swap], list[index]];
  }
  return list;
}

function strengthOf(bits) {
  if (bits >= 100) return 'Very strong';
  if (bits >= 80) return 'Strong';
  if (bits >= 60) return 'Good';
  if (bits >= 40) return 'Moderate';
  return 'Weak';
}

function generate() {
  const length = Number(lengthInput.value);
  const { sets, excludeSimilar } = activePool();
  lengthValue.textContent = String(length);
  lengthStat.textContent = String(length);

  if (!sets.length) {
    output.value = '';
    strengthEl.textContent = 'Select a set';
    entropyEl.textContent = '—';
    statusEl.textContent = 'Enable at least one character set to generate a password.';
    return;
  }

  const pool = sets.join('');
  const characters = [];
  // Guarantee one character from every selected set.
  sets.forEach((set) => characters.push(set[randomInt(set.length)]));
  while (characters.length < length) characters.push(pool[randomInt(pool.length)]);
  const result = shuffle(characters).slice(0, length);

  output.value = result.join('');
  const bits = Math.round(length * Math.log2(pool.length));
  strengthEl.textContent = strengthOf(bits);
  entropyEl.textContent = `${bits} bits`;
  statusEl.textContent = `Generated locally with crypto.getRandomValues.${excludeSimilar ? ' Similar-looking characters are excluded.' : ''} Copy it before closing the tab — it is not stored.`;
}

generateBtn.addEventListener('click', () => {
  generate();
  toast('New password generated.', 'success');
});

lengthInput.addEventListener('input', generate);
options.forEach((option) => option.addEventListener('change', generate));

bindCopy(copyBtn, () => {
  if (!output.value) {
    toast('Generate a password first.', 'warn');
    return '';
  }
  return output.value;
});

generate();
