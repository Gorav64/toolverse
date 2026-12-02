import { $, $$, formatNumber } from '../ui.js';

const modeGroup = $('[data-mode-group]');
const modeHint = $('[data-mode-hint]');
const amountLabel = $('[data-amount-label]');
const amountInput = $('[data-amount]');
const rateInput = $('[data-rate]');
const presetGroup = $('[data-preset-group]');
const calcBtn = $('[data-calc]');
const resetBtn = $('[data-reset]');

const gstEl = $('[data-gst]');
const caption = $('[data-caption]');
const baseEl = $('[data-base]');
const gstSubEl = $('[data-gst-sub]');
const totalEl = $('[data-total]');
const rateOut = $('[data-rate-out]');
const formula = $('[data-formula]');

let mode = 'exclusive';

function money(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
}

function syncPresets() {
  const rate = Number(rateInput.value);
  $$('[data-preset]', presetGroup).forEach((button) => {
    const active = Number(button.dataset.preset) === rate;
    button.classList.toggle('is-active', active);
  });
}

function update() {
  const amount = Number(amountInput.value);
  const rate = Number(rateInput.value);
  if (!Number.isFinite(amount) || !Number.isFinite(rate) || amount < 0 || rate < 0 || amountInput.value === '') {
    gstEl.textContent = '—';
    caption.textContent = 'Enter a non-negative amount and GST rate.';
    [baseEl, gstSubEl, totalEl, rateOut].forEach((el) => (el.textContent = '—'));
    formula.innerHTML = '';
    return;
  }

  let base;
  let gst;
  let total;
  if (mode === 'exclusive') {
    base = amount;
    gst = (base * rate) / 100;
    total = base + gst;
  } else {
    total = amount;
    base = total / (1 + rate / 100);
    gst = total - base;
  }

  gstEl.textContent = money(gst);
  caption.textContent =
    mode === 'exclusive'
      ? `${formatNumber(rate, 2)}% GST on ${money(base)} is ${money(gst)}, making the total ${money(total)}.`
      : `${money(total)} includes ${formatNumber(rate, 2)}% GST of ${money(gst)}; the base price is ${money(base)}.`;
  baseEl.textContent = money(base);
  gstSubEl.textContent = money(gst);
  totalEl.textContent = money(total);
  rateOut.textContent = `${formatNumber(rate, 2)}%`;

  formula.innerHTML =
    mode === 'exclusive'
      ? `<strong>GST</strong> = base × rate ÷ 100 = ${money(base)} × ${formatNumber(rate, 2)} ÷ 100 = ${money(
          gst
        )}<br><strong>Total</strong> = base + GST = ${money(total)}`
      : `<strong>Base</strong> = total ÷ (1 + rate ÷ 100) = ${money(total)} ÷ ${formatNumber(
          1 + rate / 100,
          4
        )} = ${money(base)}<br><strong>GST</strong> = total − base = ${money(gst)}`;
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
  modeHint.textContent =
    mode === 'exclusive'
      ? 'Enter a price before tax and add GST on top.'
      : 'Enter a price that already includes GST and work backwards to the base price.';
  amountLabel.textContent = mode === 'exclusive' ? 'Amount before GST (₹)' : 'Amount including GST (₹)';
  update();
});

presetGroup.addEventListener('click', (event) => {
  const button = event.target.closest('[data-preset]');
  if (!button) return;
  rateInput.value = button.dataset.preset;
  syncPresets();
  update();
});

[amountInput, rateInput].forEach((input) =>
  input.addEventListener('input', () => {
    syncPresets();
    update();
  })
);
calcBtn.addEventListener('click', update);
resetBtn.addEventListener('click', () => {
  amountInput.value = '1000';
  rateInput.value = '18';
  mode = 'exclusive';
  $$('[data-mode]', modeGroup).forEach((entry) => {
    const active = entry.dataset.mode === 'exclusive';
    entry.classList.toggle('is-active', active);
    entry.setAttribute('aria-pressed', String(active));
  });
  modeHint.textContent = 'Enter a price before tax and add GST on top.';
  amountLabel.textContent = 'Amount before GST (₹)';
  syncPresets();
  update();
});

syncPresets();
update();
