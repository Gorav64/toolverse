import { $, $$, formatNumber } from '../ui.js';

const unitGroup = $('[data-unit-group]');
const metricPanel = $('[data-metric]');
const imperialPanel = $('[data-imperial]');
const heightCm = $('[data-height-cm]');
const weightKg = $('[data-weight-kg]');
const heightFt = $('[data-height-ft]');
const heightIn = $('[data-height-in]');
const weightLb = $('[data-weight-lb]');
const bmiEl = $('[data-bmi]');
const categoryEl = $('[data-category]');
const marker = $('[data-marker]');
const rangeEl = $('[data-range]');
const categoryShort = $('[data-category-short]');
const calcBtn = $('[data-calc]');
const resetBtn = $('[data-reset]');

let unit = 'metric';

function classify(bmi) {
  if (bmi < 18.5) return { label: 'Underweight', color: '#60a5fa' };
  if (bmi < 25) return { label: 'Healthy weight', color: '#34d399' };
  if (bmi < 30) return { label: 'Overweight', color: '#fbbf24' };
  return { label: 'Obesity', color: '#fb7185' };
}

function compute() {
  let metres;
  let kilograms;
  if (unit === 'metric') {
    const cm = Number(heightCm.value);
    kilograms = Number(weightKg.value);
    if (!cm || !kilograms) return null;
    metres = cm / 100;
  } else {
    const feet = Number(heightFt.value) || 0;
    const inches = Number(heightIn.value) || 0;
    kilograms = (Number(weightLb.value) || 0) * 0.45359237;
    metres = (feet * 12 + inches) * 0.0254;
    if (!metres || !kilograms) return null;
  }
  if (!Number.isFinite(metres) || !Number.isFinite(kilograms)) return null;
  if (metres < 0.5 || metres > 2.8 || kilograms < 10 || kilograms > 400) return null;
  return { metres, kilograms };
}

function update() {
  const data = compute();
  if (!data) {
    bmiEl.textContent = '—';
    categoryEl.textContent = 'Enter a valid height and weight to see your BMI and category.';
    marker.style.left = '0%';
    rangeEl.textContent = '—';
    categoryShort.textContent = '—';
    return;
  }
  const { metres, kilograms } = data;
  const bmi = kilograms / (metres * metres);
  const category = classify(bmi);
  bmiEl.textContent = formatNumber(bmi, 1);
  categoryEl.textContent = `This falls in the general “${category.label.toLocaleLowerCase()}” band. BMI is a screening measure, not a diagnosis.`;
  categoryEl.style.color = category.color;
  categoryShort.textContent = category.label;
  categoryShort.style.color = category.color;
  marker.style.left = `${Math.min(100, Math.max(0, (bmi / 45) * 100))}%`;

  const minKg = 18.5 * metres * metres;
  const maxKg = 24.9 * metres * metres;
  const minLb = minKg / 0.45359237;
  const maxLb = maxKg / 0.45359237;
  rangeEl.textContent =
    unit === 'metric'
      ? `${formatNumber(minKg, 1)}–${formatNumber(maxKg, 1)} kg`
      : `${formatNumber(minLb, 0)}–${formatNumber(maxLb, 0)} lb`;
}

unitGroup.addEventListener('click', (event) => {
  const button = event.target.closest('[data-unit]');
  if (!button) return;
  unit = button.dataset.unit;
  $$('[data-unit]', unitGroup).forEach((entry) => {
    const active = entry === button;
    entry.classList.toggle('is-active', active);
    entry.setAttribute('aria-pressed', String(active));
  });
  metricPanel.hidden = unit !== 'metric';
  imperialPanel.hidden = unit !== 'imperial';
  update();
});

[heightCm, weightKg, heightFt, heightIn, weightLb].forEach((input) =>
  input.addEventListener('input', update)
);
calcBtn.addEventListener('click', update);
resetBtn.addEventListener('click', () => {
  heightCm.value = '170';
  weightKg.value = '68';
  heightFt.value = '5';
  heightIn.value = '7';
  weightLb.value = '150';
  update();
});

update();
