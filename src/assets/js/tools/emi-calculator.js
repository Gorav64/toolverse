import { $, $$, formatNumber } from '../ui.js';

const currencySelect = $('[data-currency]');
const principalInput = $('[data-principal]');
const rateInput = $('[data-rate]');
const tenureInput = $('[data-tenure]');
const tenureGroup = $('[data-tenure-group]');
const calcBtn = $('[data-calc]');
const resetBtn = $('[data-reset]');

const emiEl = $('[data-emi]');
const caption = $('[data-caption]');
const interestEl = $('[data-interest]');
const totalEl = $('[data-total]');
const principalOut = $('[data-principal-out]');
const paymentsEl = $('[data-payments]');
const principalBar = $('[data-principal-bar]');
const interestBar = $('[data-interest-bar]');
const principalShare = $('[data-principal-share]');
const interestShare = $('[data-interest-share]');
const formula = $('[data-formula]');

let unit = 'years';

function money(value) {
  const currency = currencySelect.value;
  return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
}

function update() {
  const principal = Number(principalInput.value);
  const annualRate = Number(rateInput.value);
  const tenure = Number(tenureInput.value);
  const months = unit === 'years' ? Math.round(tenure * 12) : Math.round(tenure);

  if (
    !Number.isFinite(principal) ||
    !Number.isFinite(annualRate) ||
    !Number.isFinite(months) ||
    principal <= 0 ||
    annualRate < 0 ||
    months < 1
  ) {
    emiEl.textContent = '—';
    caption.textContent = 'Enter a positive loan amount, a non-negative interest rate and a tenure of at least one month.';
    [interestEl, totalEl, principalOut, paymentsEl, principalShare, interestShare].forEach(
      (el) => (el.textContent = '—')
    );
    principalBar.style.width = '0%';
    interestBar.style.width = '0%';
    formula.innerHTML = '';
    return;
  }

  const monthlyRate = annualRate / 100 / 12;
  const emi =
    monthlyRate === 0
      ? principal / months
      : (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) /
        (Math.pow(1 + monthlyRate, months) - 1);
  const total = emi * months;
  const interest = total - principal;
  const principalPct = (principal / total) * 100;
  const interestPct = 100 - principalPct;

  emiEl.textContent = money(emi);
  caption.textContent = `${money(emi)} per month for ${months} ${months === 1 ? 'month' : 'months'} at ${formatNumber(
    annualRate,
    2
  )}% annual interest.`;
  interestEl.textContent = money(interest);
  totalEl.textContent = money(total);
  principalOut.textContent = money(principal);
  paymentsEl.textContent = formatNumber(months, 0);
  principalBar.style.width = `${principalPct.toFixed(2)}%`;
  interestBar.style.width = `${interestPct.toFixed(2)}%`;
  principalShare.textContent = `${formatNumber(principalPct, 1)}%`;
  interestShare.textContent = `${formatNumber(interestPct, 1)}%`;

  const r = annualRate / 12 / 100;
  formula.innerHTML =
    monthlyRate === 0
      ? `<strong>EMI</strong> = principal ÷ months = ${money(principal)} ÷ ${months} = ${money(emi)}<br>With 0% interest, total payment equals the principal.`
      : `<strong>EMI</strong> = P × r × (1 + r)<sup>n</sup> ÷ ((1 + r)<sup>n</sup> − 1)<br>P = ${money(
          principal
        )}, r = ${formatNumber(monthlyRate * 100, 4)}% monthly, n = ${months}`;
}

tenureGroup.addEventListener('click', (event) => {
  const button = event.target.closest('[data-unit]');
  if (!button) return;
  const next = button.dataset.unit;
  if (next !== unit) {
    const value = Number(tenureInput.value);
    if (Number.isFinite(value) && value > 0) {
      tenureInput.value = next === 'months' ? String(Math.round(value * 12)) : String(Math.max(1, Math.round((value / 12) * 10) / 10));
    }
    unit = next;
  }
  $$('[data-unit]', tenureGroup).forEach((entry) => {
    const active = entry === button;
    entry.classList.toggle('is-active', active);
    entry.setAttribute('aria-pressed', String(active));
  });
  update();
});

[principalInput, rateInput, tenureInput, currencySelect].forEach((input) =>
  input.addEventListener('input', update)
);
currencySelect.addEventListener('change', update);
calcBtn.addEventListener('click', update);
resetBtn.addEventListener('click', () => {
  currencySelect.value = 'INR';
  principalInput.value = '500000';
  rateInput.value = '8.5';
  tenureInput.value = '5';
  unit = 'years';
  $$('[data-unit]', tenureGroup).forEach((entry) => {
    const active = entry.dataset.unit === 'years';
    entry.classList.toggle('is-active', active);
    entry.setAttribute('aria-pressed', String(active));
  });
  update();
});

update();
