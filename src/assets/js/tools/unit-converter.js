import { $, $$ } from '../ui.js';

const catGroup = $('[data-cat-group]');
const valueInput = $('[data-value]');
const fromSelect = $('[data-from]');
const toSelect = $('[data-to]');
const resultEl = $('[data-result]');
const captionEl = $('[data-caption]');
const formulaEl = $('[data-formula]');
const swapBtn = $('[data-swap]');
const resetBtn = $('[data-reset]');

const FACTORS = {
  length: {
    label: 'Length',
    defaults: ['m', 'ft'],
    units: [
      { id: 'mm', label: 'Millimeter (mm)', factor: 0.001 },
      { id: 'cm', label: 'Centimeter (cm)', factor: 0.01 },
      { id: 'm', label: 'Meter (m)', factor: 1 },
      { id: 'km', label: 'Kilometer (km)', factor: 1000 },
      { id: 'in', label: 'Inch (in)', factor: 0.0254 },
      { id: 'ft', label: 'Foot (ft)', factor: 0.3048 },
      { id: 'yd', label: 'Yard (yd)', factor: 0.9144 },
      { id: 'mi', label: 'Mile (mi)', factor: 1609.344 },
      { id: 'nmi', label: 'Nautical mile (nmi)', factor: 1852 },
    ],
  },
  weight: {
    label: 'Weight',
    defaults: ['kg', 'lb'],
    units: [
      { id: 'mg', label: 'Milligram (mg)', factor: 0.000001 },
      { id: 'g', label: 'Gram (g)', factor: 0.001 },
      { id: 'kg', label: 'Kilogram (kg)', factor: 1 },
      { id: 't', label: 'Metric ton (t)', factor: 1000 },
      { id: 'oz', label: 'Ounce (oz)', factor: 0.028349523125 },
      { id: 'lb', label: 'Pound (lb)', factor: 0.45359237 },
      { id: 'st', label: 'Stone (st)', factor: 6.35029318 },
    ],
  },
  temperature: {
    label: 'Temperature',
    defaults: ['c', 'f'],
    units: [
      { id: 'c', label: 'Celsius (°C)', toBase: (value) => value, fromBase: (value) => value },
      {
        id: 'f',
        label: 'Fahrenheit (°F)',
        toBase: (value) => ((value - 32) * 5) / 9,
        fromBase: (value) => (value * 9) / 5 + 32,
      },
      { id: 'k', label: 'Kelvin (K)', toBase: (value) => value - 273.15, fromBase: (value) => value + 273.15 },
    ],
  },
  area: {
    label: 'Area',
    defaults: ['m2', 'ft2'],
    units: [
      { id: 'mm2', label: 'Square millimeter (mm²)', factor: 0.000001 },
      { id: 'cm2', label: 'Square centimeter (cm²)', factor: 0.0001 },
      { id: 'm2', label: 'Square meter (m²)', factor: 1 },
      { id: 'ha', label: 'Hectare (ha)', factor: 10000 },
      { id: 'km2', label: 'Square kilometer (km²)', factor: 1000000 },
      { id: 'in2', label: 'Square inch (in²)', factor: 0.00064516 },
      { id: 'ft2', label: 'Square foot (ft²)', factor: 0.09290304 },
      { id: 'yd2', label: 'Square yard (yd²)', factor: 0.83612736 },
      { id: 'ac', label: 'Acre (ac)', factor: 4046.8564224 },
    ],
  },
  volume: {
    label: 'Volume',
    defaults: ['l', 'gal'],
    units: [
      { id: 'ml', label: 'Milliliter (ml)', factor: 0.001 },
      { id: 'l', label: 'Liter (l)', factor: 1 },
      { id: 'm3', label: 'Cubic meter (m³)', factor: 1000 },
      { id: 'tsp', label: 'Teaspoon (US)', factor: 0.00492892159375 },
      { id: 'tbsp', label: 'Tablespoon (US)', factor: 0.01478676478125 },
      { id: 'floz', label: 'Fluid ounce (US)', factor: 0.0295735295625 },
      { id: 'cup', label: 'Cup (US)', factor: 0.2365882365 },
      { id: 'pt', label: 'Pint (US)', factor: 0.473176473 },
      { id: 'qt', label: 'Quart (US)', factor: 0.946352946 },
      { id: 'gal', label: 'Gallon (US)', factor: 3.785411784 },
    ],
  },
  speed: {
    label: 'Speed',
    defaults: ['kmh', 'mph'],
    units: [
      { id: 'ms', label: 'Meters per second (m/s)', factor: 1 },
      { id: 'kmh', label: 'Kilometers per hour (km/h)', factor: 0.2777777777777778 },
      { id: 'mph', label: 'Miles per hour (mph)', factor: 0.44704 },
      { id: 'kn', label: 'Knot (kn)', factor: 0.5144444444444445 },
      { id: 'fts', label: 'Feet per second (ft/s)', factor: 0.3048 },
    ],
  },
};

const TEMP_FORMULAS = {
  'c-f': '°F = °C × 9/5 + 32',
  'f-c': '°C = (°F − 32) × 5/9',
  'c-k': 'K = °C + 273.15',
  'k-c': '°C = K − 273.15',
  'f-k': 'K = (°F − 32) × 5/9 + 273.15',
  'k-f': '°F = (K − 273.15) × 9/5 + 32',
};

let category = 'length';

function formatValue(value) {
  if (!Number.isFinite(value)) return '—';
  const absolute = Math.abs(value);
  if (absolute !== 0 && (absolute < 0.0001 || absolute >= 1e12)) return value.toExponential(4);
  const rounded = Number(value.toPrecision(8));
  return rounded.toLocaleString('en-US', { maximumSignificantDigits: 8 });
}

function unitById(cat, id) {
  return FACTORS[cat].units.find((unit) => unit.id === id);
}

function fillSelect(select, units, selected) {
  select.innerHTML = units
    .map((unit) => `<option value="${unit.id}"${unit.id === selected ? ' selected' : ''}>${unit.label}</option>`)
    .join('');
}

function update() {
  const config = FACTORS[category];
  const from = unitById(category, fromSelect.value);
  const to = unitById(category, toSelect.value);
  if (!from || !to) return;

  const raw = valueInput.value;
  const value = Number(raw);
  if (raw === '' || !Number.isFinite(value)) {
    resultEl.textContent = '—';
    captionEl.textContent = 'Enter a value to convert.';
    formulaEl.innerHTML = '';
    return;
  }

  let result;
  if (category === 'temperature') {
    result = from.id === to.id ? value : to.fromBase(from.toBase(value));
  } else {
    const base = value * from.factor;
    result = base / to.factor;
  }

  resultEl.textContent = formatValue(result);
  captionEl.textContent = `${formatValue(value)} ${from.label} = ${formatValue(result)} ${to.label}`;

  if (category === 'temperature') {
    formulaEl.innerHTML =
      from.id === to.id
        ? 'No conversion needed — the units are the same.'
        : `<strong>Formula</strong> ${esc(TEMP_FORMULAS[`${from.id}-${to.id}`] || '')}`;
  } else if (from.id === to.id) {
    formulaEl.innerHTML = 'No conversion needed — the units are the same.';
  } else {
    formulaEl.innerHTML = `<strong>result</strong> = ${formatValue(value)} × ${from.factor} ÷ ${to.factor} = ${formatValue(
      result
    )}`;
  }
}

function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function setCategory(next) {
  category = next;
  const config = FACTORS[category];
  fillSelect(fromSelect, config.units, config.defaults[0]);
  fillSelect(toSelect, config.units, config.defaults[1]);
  update();
}

catGroup.addEventListener('click', (event) => {
  const button = event.target.closest('[data-cat]');
  if (!button) return;
  const next = button.dataset.cat;
  if (next === category) return;
  $$('[data-cat]', catGroup).forEach((entry) => {
    const active = entry === button;
    entry.classList.toggle('is-active', active);
    entry.setAttribute('aria-pressed', String(active));
  });
  setCategory(next);
});

swapBtn.addEventListener('click', () => {
  const from = fromSelect.value;
  fromSelect.value = toSelect.value;
  toSelect.value = from;
  update();
});

resetBtn.addEventListener('click', () => {
  const config = FACTORS[category];
  valueInput.value = '1';
  fillSelect(fromSelect, config.units, config.defaults[0]);
  fillSelect(toSelect, config.units, config.defaults[1]);
  update();
});

valueInput.addEventListener('input', update);
fromSelect.addEventListener('change', update);
toSelect.addEventListener('change', update);

setCategory('length');
