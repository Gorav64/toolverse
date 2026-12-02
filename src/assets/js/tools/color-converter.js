import { $, $$, bindCopy } from '../ui.js';

const picker = $('[data-picker]');
const hexInput = $('[data-hex]');
const swatch = $('[data-swatch]');
const rgbInputs = Object.fromEntries($$('[data-rgb]').map((el) => [el.dataset.rgb, el]));
const hslInputs = Object.fromEntries($$('[data-hsl]').map((el) => [el.dataset.hsl, el]));
const formatEls = Object.fromEntries($$('[data-format]').map((el) => [el.dataset.format, el]));
const contrastWhite = $('[data-contrast-white]');
const contrastBlack = $('[data-contrast-black]');
const bestEl = $('[data-best]');

let rgb = { r: 79, g: 124, b: 255 };
let syncing = false;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function hexToRgb(value) {
  let hex = String(value || '').trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(hex)) {
    hex = hex.split('').map((char) => char + char).join('');
  }
  if (!/^[0-9a-f]{6}$/i.test(hex)) return null;
  return {
    r: Number.parseInt(hex.slice(0, 2), 16),
    g: Number.parseInt(hex.slice(2, 4), 16),
    b: Number.parseInt(hex.slice(4, 6), 16),
  };
}

function rgbToHex({ r, g, b }) {
  return `#${[r, g, b].map((value) => clamp(Math.round(value), 0, 255).toString(16).padStart(2, '0')).join('')}`;
}

function rgbToHsl({ r, g, b }) {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;
  let h = 0;
  if (delta !== 0) {
    if (max === red) h = ((green - blue) / delta) % 6;
    else if (max === green) h = (blue - red) / delta + 2;
    else h = (red - green) / delta + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const l = (max + min) / 2;
  const s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToRgb({ h, s, l }) {
  const hue = ((h % 360) + 360) % 360;
  const sat = clamp(s, 0, 100) / 100;
  const light = clamp(l, 0, 100) / 100;
  const c = (1 - Math.abs(2 * light - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = light - c / 2;
  let red = 0;
  let green = 0;
  let blue = 0;
  if (hue < 60) [red, green, blue] = [c, x, 0];
  else if (hue < 120) [red, green, blue] = [x, c, 0];
  else if (hue < 180) [red, green, blue] = [0, c, x];
  else if (hue < 240) [red, green, blue] = [0, x, c];
  else if (hue < 300) [red, green, blue] = [x, 0, c];
  else [red, green, blue] = [c, 0, x];
  return {
    r: Math.round((red + m) * 255),
    g: Math.round((green + m) * 255),
    b: Math.round((blue + m) * 255),
  };
}

function rgbToCmyk({ r, g, b }) {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const k = 1 - Math.max(red, green, blue);
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
  return {
    c: Math.round(((1 - red - k) / (1 - k)) * 100),
    m: Math.round(((1 - green - k) / (1 - k)) * 100),
    y: Math.round(((1 - blue - k) / (1 - k)) * 100),
    k: Math.round(k * 100),
  };
}

function luminance({ r, g, b }) {
  const channel = (value) => {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  const light = Math.max(la, lb);
  const dark = Math.min(la, lb);
  return (light + 0.05) / (dark + 0.05);
}

function ratioLabel(value) {
  const ratio = `${value.toFixed(2)}:1`;
  if (value >= 7) return `${ratio} · AAA`;
  if (value >= 4.5) return `${ratio} · AA`;
  if (value >= 3) return `${ratio} · AA large`;
  return `${ratio} · fails`;
}

function render(source) {
  if (syncing) return;
  syncing = true;
  const hex = rgbToHex(rgb);
  const hsl = rgbToHsl(rgb);
  const cmyk = rgbToCmyk(rgb);

  if (source !== 'picker') picker.value = hex;
  if (source !== 'hex') hexInput.value = hex;
  if (source !== 'rgb') {
    rgbInputs.r.value = String(rgb.r);
    rgbInputs.g.value = String(rgb.g);
    rgbInputs.b.value = String(rgb.b);
  }
  if (source !== 'hsl') {
    hslInputs.h.value = String(hsl.h);
    hslInputs.s.value = String(hsl.s);
    hslInputs.l.value = String(hsl.l);
  }

  formatEls.hex.textContent = hex;
  formatEls.rgb.textContent = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  formatEls.hsl.textContent = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
  formatEls.cmyk.textContent = `cmyk(${cmyk.c}, ${cmyk.m}, ${cmyk.y}, ${cmyk.k})`;

  swatch.style.background = hex;

  const white = contrast(rgb, { r: 255, g: 255, b: 255 });
  const black = contrast(rgb, { r: 0, g: 0, b: 0 });
  contrastWhite.textContent = ratioLabel(white);
  contrastBlack.textContent = ratioLabel(black);
  const useWhite = white >= black;
  bestEl.textContent = useWhite ? 'White text' : 'Black text';
  bestEl.style.color = useWhite ? '#ffffff' : '#05070f';

  syncing = false;
}

picker.addEventListener('input', () => {
  const next = hexToRgb(picker.value);
  if (!next) return;
  rgb = next;
  render('picker');
});

hexInput.addEventListener('input', () => {
  const next = hexToRgb(hexInput.value);
  if (!next) return;
  rgb = next;
  render('hex');
});

Object.values(rgbInputs).forEach((input) => {
  input.addEventListener('input', () => {
    const next = {
      r: clamp(Number.parseInt(rgbInputs.r.value, 10) || 0, 0, 255),
      g: clamp(Number.parseInt(rgbInputs.g.value, 10) || 0, 0, 255),
      b: clamp(Number.parseInt(rgbInputs.b.value, 10) || 0, 0, 255),
    };
    rgb = next;
    render('rgb');
  });
});

Object.values(hslInputs).forEach((input) => {
  input.addEventListener('input', () => {
    const next = hslToRgb({
      h: clamp(Number.parseInt(hslInputs.h.value, 10) || 0, 0, 360),
      s: clamp(Number.parseInt(hslInputs.s.value, 10) || 0, 0, 100),
      l: clamp(Number.parseInt(hslInputs.l.value, 10) || 0, 0, 100),
    });
    rgb = next;
    render('hsl');
  });
});

$$('[data-copy-format]').forEach((button) => {
  bindCopy(button, () => formatEls[button.dataset.copyFormat].textContent);
});

render('init');
