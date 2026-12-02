import { $, $$ } from '../ui.js';

const billEl = $('[data-bill]');
const peopleEl = $('[data-people]');
const currencyEl = $('[data-currency]');
const rangeEl = $('[data-range]');
const rangeValue = $('[data-range-value]');
const percentEl = $('[data-percent]');
const roundEl = $('[data-round]');
const tipEl = $('[data-tip]');
const totalEl = $('[data-total]');
const perPersonEl = $('[data-per-person]');
const formulaEl = $('[data-formula]');

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function money(value) {
  const symbol = currencyEl.value;
  return `${symbol}${value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function readNumber(el, fallback) {
  const value = Number.parseFloat(el.value);
  return Number.isFinite(value) ? value : fallback;
}

function update() {
  const bill = Math.max(0, readNumber(billEl, 0));
  const percent = clamp(readNumber(percentEl, 0), 0, 500);
  const people = Math.max(1, Math.floor(readNumber(peopleEl, 1)));

  if (Number(peopleEl.value) !== people) peopleEl.value = String(people);
  if (Number(percentEl.value) !== percent) percentEl.value = String(percent);
  rangeEl.value = String(clamp(percent, 0, 40));
  rangeValue.textContent = `${percent}%`;

  const tip = (bill * percent) / 100;
  const total = bill + tip;
  let perPerson = total / people;
  if (roundEl.checked) perPerson = Math.round(perPerson);

  tipEl.textContent = money(tip);
  totalEl.textContent = money(total);
  perPersonEl.textContent = money(perPerson);
  formulaEl.textContent = `Tip = ${money(bill)} × ${percent} ÷ 100 = ${money(tip)}. Total ÷ ${people} ${people === 1 ? 'person' : 'people'} = ${money(total / people)}${roundEl.checked ? `, rounded to ${money(perPerson)}.` : '.'}`;
}

[billEl, percentEl, peopleEl].forEach((el) => el.addEventListener('input', update));
currencyEl.addEventListener('change', update);
roundEl.addEventListener('change', update);

rangeEl.addEventListener('input', () => {
  percentEl.value = rangeEl.value;
  update();
});

$$('[data-preset]').forEach((button) => {
  button.addEventListener('click', () => {
    percentEl.value = button.dataset.preset;
    update();
  });
});

update();
