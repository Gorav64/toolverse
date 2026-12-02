import { $, $$, formatNumber } from '../ui.js';

const modeGroup = $('[data-mode-group]');
const aInput = $('[data-a]');
const bInput = $('[data-b]');
const labelA = $('[data-label-a]');
const labelB = $('[data-label-b]');
const hint = $('[data-hint]');
const resultEl = $('[data-result]');
const resultLabel = $('[data-result-label]');
const caption = $('[data-caption]');
const formula = $('[data-formula]');
const calcBtn = $('[data-calc]');
const resetBtn = $('[data-reset]');

const MODES = {
  percentOf: {
    labelA: 'Percentage (%)',
    labelB: 'Of value',
    resultLabel: 'Answer',
    hint: 'Find a percentage of a number. Change the values and the answer updates instantly.',
    defaults: [25, 200],
    compute(a, b) {
      const value = (a / 100) * b;
      return {
        display: formatNumber(value, 4),
        caption: `${formatNumber(a, 4)}% of ${formatNumber(b, 4)} is ${formatNumber(value, 4)}.`,
        formula: `<strong>result</strong> = (${formatNumber(a, 4)} ÷ 100) × ${formatNumber(b, 4)} = ${formatNumber(value, 4)}`,
      };
    },
  },
  isPercent: {
    labelA: 'Part',
    labelB: 'Whole',
    resultLabel: 'Percentage',
    hint: 'See what percentage one number is of another. The whole cannot be zero.',
    defaults: [30, 240],
    compute(a, b) {
      if (b === 0) return { error: 'The whole cannot be zero — division by zero is undefined.' };
      const value = (a / b) * 100;
      return {
        display: `${formatNumber(value, 2)}%`,
        caption: `${formatNumber(a, 4)} is ${formatNumber(value, 2)}% of ${formatNumber(b, 4)}.`,
        formula: `<strong>percentage</strong> = (${formatNumber(a, 4)} ÷ ${formatNumber(b, 4)}) × 100 = ${formatNumber(value, 2)}%`,
      };
    },
  },
  change: {
    labelA: 'Original value',
    labelB: 'New value',
    resultLabel: 'Percentage change',
    hint: 'Compare an old value with a new one. Positive means an increase; negative means a decrease.',
    defaults: [80, 100],
    compute(a, b) {
      if (a === 0) return { error: 'The original value cannot be zero — percentage change is undefined.' };
      const value = ((b - a) / a) * 100;
      const word = value > 0 ? 'increase' : value < 0 ? 'decrease' : 'change';
      return {
        display: `${value > 0 ? '+' : ''}${formatNumber(value, 2)}%`,
        caption:
          value === 0
            ? `The value did not change: ${formatNumber(a, 4)} → ${formatNumber(b, 4)}.`
            : `That is a ${formatNumber(Math.abs(value), 2)}% ${word} from ${formatNumber(a, 4)} to ${formatNumber(b, 4)}.`,
        formula: `<strong>change</strong> = ((${formatNumber(b, 4)} − ${formatNumber(a, 4)}) ÷ ${formatNumber(
          a,
          4
        )}) × 100 = ${formatNumber(value, 2)}%`,
      };
    },
  },
};

let mode = 'percentOf';

function updateLabels() {
  const config = MODES[mode];
  labelA.textContent = config.labelA;
  labelB.textContent = config.labelB;
  resultLabel.textContent = config.resultLabel;
  hint.textContent = config.hint;
}

function update() {
  const config = MODES[mode];
  const a = Number(aInput.value);
  const b = Number(bInput.value);
  if (!Number.isFinite(a) || !Number.isFinite(b) || aInput.value === '' || bInput.value === '') {
    resultEl.textContent = '—';
    caption.textContent = 'Enter both values to see the result.';
    formula.innerHTML = '';
    return;
  }
  const outcome = config.compute(a, b);
  if (outcome.error) {
    resultEl.textContent = '—';
    caption.textContent = outcome.error;
    formula.innerHTML = '';
    return;
  }
  resultEl.textContent = outcome.display;
  caption.textContent = outcome.caption;
  formula.innerHTML = outcome.formula;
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
  updateLabels();
  const [a, b] = MODES[mode].defaults;
  aInput.value = String(a);
  bInput.value = String(b);
  update();
});

[aInput, bInput].forEach((field) => field.addEventListener('input', update));
calcBtn.addEventListener('click', update);
resetBtn.addEventListener('click', () => {
  const [a, b] = MODES[mode].defaults;
  aInput.value = String(a);
  bInput.value = String(b);
  update();
});

updateLabels();
update();
