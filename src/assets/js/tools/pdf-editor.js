import {
  $,
  attachDropzone,
  downloadBlob,
  escapeHtml,
  fileBaseName,
  formatBytes,
  loadPdfJs,
  loadPdfLib,
  setBusy,
  toast,
} from '../ui.js';

const MAX_PREVIEW_PAGES = 50;
const MAX_IMAGE_EDGE = 2200;
const TEXT_COLORS = ['#111111', '#ffffff', '#dc2626', '#2563eb', '#059669'];
const WINANSI_ONLY = /[^\u0020-\u007E\u00A0-\u00FF\u20AC]/;
const FONT_STACKS = {
  sans: 'Helvetica, Arial, "Liberation Sans", sans-serif',
  serif: '"Times New Roman", Times, "Liberation Serif", serif',
  mono: '"Courier New", Courier, "Liberation Mono", monospace',
};
const STANDARD_FONT_NAMES = {
  sans: { regular: 'Helvetica', bold: 'HelveticaBold', italic: 'HelveticaOblique', both: 'HelveticaBoldOblique' },
  serif: { regular: 'TimesRoman', bold: 'TimesRomanBold', italic: 'TimesRomanItalic', both: 'TimesRomanBoldItalic' },
  mono: { regular: 'Courier', bold: 'CourierBold', italic: 'CourierOblique', both: 'CourierBoldOblique' },
};

const dropzone = $('[data-dropzone]');
const input = $('[data-file-input]');
const imageInput = $('[data-image-input]');
const loadingEl = $('[data-loading]');
const errorEl = $('[data-error]');
const errorText = $('[data-error-text]');
const editorEl = $('[data-editor]');
const pagesEl = $('[data-pages]');
const fileLabel = $('[data-file-label]');
const fileMeta = $('[data-file-meta]');
const statusEl = $('[data-status]');
const resultEl = $('[data-result]');
const inspector = $('[data-inspector]');
const textRow = $('[data-inspector-text]');
const sizeRow = $('[data-inspector-size]');
const textInput = $('[data-text-input]');
const textSize = $('[data-text-size]');
const textSizeValue = $('[data-text-size-value]');
const colorGroup = $('[data-color-group]');
const widthInput = $('[data-item-width]');
const widthValue = $('[data-item-width-value]');
const widthLabel = $('[data-width-label]');
const heightField = $('[data-height-field]');
const heightInput = $('[data-item-height]');
const heightValue = $('[data-item-height-value]');
const deleteTextBtn = $('[data-delete-text]');
const deleteItemBtn = $('[data-delete-item]');
const exportBtn = $('[data-export]');
const resetBtn = $('[data-reset]');
const removeBtn = $('[data-remove-file]');
const textModeBtn = $('[data-text-mode]');
const hintEl = $('[data-editor-hint]');
const HINT_ADD = 'Drag an item to move it · click an item to style it · select and press Delete to remove it.';
const HINT_TEXT = 'Click any line of text on the page to rewrite it in place · press Esc to stop.';

let state = null;
let loadToken = 0;
let nextId = 1;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function showError(message) {
  errorText.textContent = message;
  errorEl.hidden = false;
}
function clearError() {
  errorEl.hidden = true;
  errorText.textContent = '';
}
function resetResult() {
  resultEl.hidden = true;
  resultEl.innerHTML = '';
}

/* ------------------------------------------------------------------ */
/* Loading and preview                                                 */
/* ------------------------------------------------------------------ */
async function openFile(files) {
  const file = files && files[0];
  if (!file) return;
  if (!(file.type === 'application/pdf' || /\.pdf$/i.test(file.name))) {
    showError('Choose a PDF file.');
    return;
  }

  const token = ++loadToken;
  clearError();
  resetResult();
  statusEl.textContent = '';
  loadingEl.hidden = false;
  loadingEl.textContent = 'Opening the PDF…';

  try {
    const [pdfjs, buffer] = await Promise.all([loadPdfJs(), file.arrayBuffer()]);
    const bytes = new Uint8Array(buffer);
    const doc = await pdfjs.getDocument({ data: bytes.slice() }).promise;
    if (token !== loadToken) return;

    state = {
      file,
      bytes,
      pdfjs,
      pdfjsDoc: doc,
      totalPages: doc.numPages,
      previewPages: Math.min(doc.numPages, MAX_PREVIEW_PAGES),
      pages: [],
      items: [],
      edits: [],
      selectedId: null,
      textMode: false,
    };

    pagesEl.innerHTML = '';
    editorEl.hidden = false;
    fileLabel.textContent = file.name;
    fileLabel.title = file.name;
    fileMeta.textContent = `${formatBytes(file.size)} · ${doc.numPages} ${doc.numPages === 1 ? 'page' : 'pages'}`;

    for (let number = 1; number <= state.previewPages; number += 1) {
      if (token !== loadToken) return;
      loadingEl.textContent = `Rendering page ${number} of ${state.previewPages}…`;
      await renderPage(number);
    }
    if (token !== loadToken) return;

    if (doc.numPages > MAX_PREVIEW_PAGES) {
      toast(`Preview limited to the first ${MAX_PREVIEW_PAGES} pages.`, 'info', 5000);
    }
    toast(`${doc.numPages} ${doc.numPages === 1 ? 'page' : 'pages'} ready to edit.`, 'success');
    renderInspector();
    textModeBtn.setAttribute('aria-pressed', 'false');
    hintEl.textContent = HINT_ADD;
    renderTextLayer();
  } catch (error) {
    if (token !== loadToken) return;
    state = null;
    editorEl.hidden = true;
    const message = /password/i.test(String(error.name) + String(error.message))
      ? 'This PDF is password-protected. Unlock it first, then open the unlocked copy.'
      : `That file could not be read as a PDF. ${error.message || ''}`.trim();
    showError(message);
  } finally {
    if (token === loadToken) loadingEl.hidden = true;
  }
}

async function renderPage(number) {
  const doc = state.pdfjsDoc;
  const page = await doc.getPage(number);
  const base = page.getViewport({ scale: 1 });
  const widthPt = base.width;
  const heightPt = base.height;
  const rotation = ((page.rotate % 360) + 360) % 360;

  const wrap = document.createElement('section');
  wrap.className = 'editor-page';
  wrap.dataset.page = String(number);

  const label = document.createElement('span');
  label.className = 'editor-page-label';
  label.textContent = `Page ${number}`;

  const sheet = document.createElement('div');
  sheet.className = 'editor-sheet';
  sheet.style.aspectRatio = `${widthPt} / ${heightPt}`;

  const canvas = document.createElement('canvas');
  canvas.className = 'editor-canvas';

  const overlay = document.createElement('div');
  overlay.className = 'editor-overlay';

  const textLayer = document.createElement('div');
  textLayer.className = 'text-layer';

  sheet.append(canvas, overlay, textLayer);
  wrap.append(label, sheet);
  pagesEl.append(wrap);

  const scale = sheet.clientWidth ? sheet.clientWidth / widthPt : 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const viewport = page.getViewport({ scale: Math.max(scale, 0.2) * dpr });
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);

  await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;

  const textRuns = await collectTextRuns(page, { number, widthPt, heightPt });
  textRuns.forEach((run, index) => {
    run.key = `${number}:${index}`;
  });

  state.pages.push({
    number,
    index: number - 1,
    widthPt,
    heightPt,
    rotation,
    sheet,
    overlay,
    textLayer,
    textRuns,
    canvas,
    canvasScale: canvas.width / widthPt,
    scale,
  });
}

/* ------------------------------------------------------------------ */
/* Text runs (existing page text)                                      */
/* ------------------------------------------------------------------ */
async function collectTextRuns(page, info) {
  let content;
  try {
    content = await page.getTextContent();
  } catch {
    return [];
  }
  const styles = content.styles || {};
  const viewport = page.getViewport({ scale: 1 });
  const raw = [];

  content.items.forEach((item) => {
    if (typeof item.str !== 'string' || !item.str.trim()) return;
    const tx = state.pdfjs.Util.transform(viewport.transform, item.transform);
    const size = Math.hypot(tx[2], tx[3]);
    if (!size || size < 4) return;
    /* Skip text drawn at an angle — rewriting rotated runs is not supported. */
    if (Math.abs(tx[1]) > 0.6 || Math.abs(tx[2]) > 0.6) return;
    const style = styles[item.fontName] || {};
    const family = String(style.fontFamily || '').toLowerCase();
    const font = /mono|courier/.test(family) ? 'mono' : /sans/.test(family) ? 'sans' : /serif|times|georgia|garamond|minion|book|roman/.test(family) ? 'serif' : 'sans';
    const ascent = clamp(Number(style.ascent) || 0.9, 0.6, 1.1);
    const descent = clamp(Math.abs(Number(style.descent)) || 0.22, 0.1, 0.35);
    raw.push({
      str: item.str.replace(/\s+$/, ''),
      x: tx[4],
      baseline: tx[5],
      width: Math.max(Number(item.width) || 0, size * 0.4),
      size,
      font,
      ascent,
      descent,
    });
  });

  raw.sort((a, b) => a.baseline - b.baseline || a.x - b.x);

  /* Join runs from the same line so a sentence is edited as one unit. */
  const runs = [];
  raw.forEach((run) => {
    const last = runs[runs.length - 1];
    if (last && last.font === run.font && Math.abs(last.baseline - run.baseline) < 0.18 * last.size && Math.abs(last.size - run.size) < 0.3) {
      const gap = run.x - (last.x + last.width);
      if (gap > -0.5 * last.size && gap < 0.45 * last.size) {
        last.str += (gap > 0.08 * last.size ? ' ' : '') + run.str;
        last.width = Math.max(last.width, run.x + run.width - last.x);
        return;
      }
    }
    runs.push({ ...run });
  });

  return runs.filter((run) => run.str.trim() && run.width > 1 && run.x < info.widthPt);
}

/* ------------------------------------------------------------------ */
/* Items                                                               */
/* ------------------------------------------------------------------ */
function pageInfo(pageNumber) {
  return state.pages.find((page) => page.number === pageNumber) || state.pages[0];
}

function visiblePage() {
  const middle = window.innerHeight / 2;
  let best = state.pages[0];
  let bestDistance = Infinity;
  state.pages.forEach((page) => {
    const rect = page.sheet.getBoundingClientRect();
    const distance = Math.abs(rect.top + rect.height / 2 - middle);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = page;
    }
  });
  return best;
}

function selected() {
  return state ? state.items.find((item) => item.id === state.selectedId) || null : null;
}

function renderItems() {
  if (!state) return;
  state.pages.forEach((page) => {
    page.overlay.innerHTML = '';
  });
  state.items.forEach((item) => {
    const page = pageInfo(item.page);
    if (!page) return;
    const el = document.createElement('div');
    el.className = `edit-item edit-item--${item.type}${item.id === state.selectedId ? ' is-selected' : ''}`;
    el.dataset.id = item.id;
    el.style.left = `${item.x * 100}%`;
    el.style.top = `${item.y * 100}%`;

    if (item.type === 'text') {
      el.style.fontSize = `${item.size * page.scale}px`;
      el.style.color = item.color;
      el.textContent = item.text || ' ';
    } else if (item.type === 'image') {
      el.style.width = `${item.w * 100}%`;
      const img = document.createElement('img');
      img.src = item.imgDataUrl;
      img.alt = '';
      el.append(img);
    } else {
      el.style.width = `${item.w * 100}%`;
      el.style.height = `${item.h * 100}%`;
    }
    page.overlay.append(el);
  });
}

function selectItem(id) {
  if (!state) return;
  state.selectedId = id;
  renderItems();
  renderInspector();
}

function renderInspector() {
  const item = selected();
  if (!item) {
    inspector.hidden = true;
    return;
  }
  inspector.hidden = false;
  textRow.hidden = item.type !== 'text';
  sizeRow.hidden = item.type === 'text';
  deleteTextBtn.hidden = item.type !== 'text';

  if (item.type === 'text') {
    textInput.value = item.text;
    textSize.value = String(item.size);
    textSizeValue.textContent = String(item.size);
    colorGroup.innerHTML = TEXT_COLORS.map(
      (color) =>
        `<button type="button" class="editor-swatch${color === item.color ? ' is-active' : ''}" style="background:${color}" data-color="${color}" aria-label="Text colour ${color}" aria-pressed="${color === item.color}"></button>`
    ).join('');
  } else {
    widthLabel.textContent = item.type === 'image' ? 'Image width' : 'Box width';
    widthInput.value = String(Math.round(item.w * 100));
    widthValue.textContent = `${Math.round(item.w * 100)}%`;
    heightField.hidden = item.type !== 'box';
    heightInput.value = String(Math.round(item.h * 100));
    heightValue.textContent = `${Math.round(item.h * 100)}%`;
  }
}

function addItem(item) {
  state.items.push(item);
  selectItem(item.id);
}

function removeSelected() {
  const item = selected();
  if (!item) return;
  state.items = state.items.filter((entry) => entry.id !== item.id);
  state.selectedId = null;
  renderItems();
  renderInspector();
}

function addText() {
  if (!state.pages.length) return;
  const page = visiblePage();
  const offset = (state.items.length % 5) * 0.03;
  const item = {
    id: `i${nextId++}`,
    type: 'text',
    page: page.number,
    x: 0.1,
    y: clamp(0.15 + offset, 0, 0.85),
    size: 18,
    color: '#111111',
    text: 'Text',
  };
  addItem(item);
  textInput.focus();
  textInput.select();
}

function addBox() {
  if (!state.pages.length) return;
  const page = visiblePage();
  const item = {
    id: `i${nextId++}`,
    type: 'box',
    page: page.number,
    x: 0.25,
    y: 0.45,
    w: 0.45,
    h: 0.055,
  };
  addItem(item);
}

async function addImage(file) {
  if (!file) return;
  if (!/^image\/(png|jpeg)$/.test(file.type)) {
    toast('Choose a PNG or JPG image for the stamp.', 'warn');
    return;
  }
  try {
    const bitmap = await createImageBitmap(file);
    const ratio = Math.min(1, MAX_IMAGE_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
    canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const imgDataUrl = canvas.toDataURL('image/png');
    const aspect = canvas.width / canvas.height;
    bitmap.close();

    if (!state.pages.length) return;
    const page = visiblePage();
    const w = 0.35;
    const h = clamp((w * (page.widthPt / page.heightPt)) / aspect, 0.01, 0.95);
    const item = {
      id: `i${nextId++}`,
      type: 'image',
      page: page.number,
      x: clamp((1 - w) / 2, 0, 0.9),
      y: clamp((1 - h) / 2, 0, 0.9),
      w,
      h,
      aspect,
      imgDataUrl,
    };
    addItem(item);
    toast('Image added. Drag it into place.', 'success');
  } catch {
    toast('That image could not be opened.', 'error');
  }
}

/* ------------------------------------------------------------------ */
/* In-place text editing                                               */
/* ------------------------------------------------------------------ */
let activeEditor = null;

function fontStack(font, bold, italic) {
  const stack = FONT_STACKS[font] || FONT_STACKS.sans;
  return { family: stack, weight: bold ? '700' : '400', style: italic ? 'italic' : 'normal' };
}

const ascentCache = new Map();
function fontBaselineRatio(stack) {
  if (ascentCache.has(stack)) return ascentCache.get(stack);
  let ratio = 0.846;
  try {
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = `120px ${stack}`;
    const metrics = ctx.measureText('Hxy');
    const asc = metrics.fontBoundingBoxAscent;
    const desc = metrics.fontBoundingBoxDescent;
    if (asc && desc && asc + desc > 0) ratio = asc / (asc + desc);
  } catch {
    /* keep the fallback ratio */
  }
  ascentCache.set(stack, ratio);
  return ratio;
}

const shade = (value) => Math.min(255, Math.round(value / 8) * 8);
const toHex = (value) => value.toString(16).padStart(2, '0');
const rgbToHex = (r, g, b) => `#${toHex(r)}${toHex(g)}${toHex(b)}`;

/* Sample the rendered page around a text run: patch colour, text colour and
   an estimated weight (from stem thickness) for the font match. */
function analyzeRun(page, run) {
  const fallback = { bg: '#ffffff', fg: '#111111', bold: false };
  if (!page.canvas || !page.canvasScale) return fallback;
  const ctx = page.canvas.getContext('2d', { willReadFrequently: true });
  const k = page.canvasScale;
  const x0 = Math.max(0, Math.floor((run.x - 1.5) * k));
  const y0 = Math.max(0, Math.floor((run.baseline - run.ascent * run.size - 1.5) * k));
  const x1 = Math.min(page.canvas.width, Math.ceil((run.x + run.width + 1.5) * k));
  const y1 = Math.min(page.canvas.height, Math.ceil((run.baseline + run.descent * run.size + 1.5) * k));
  const w = x1 - x0;
  const h = y1 - y0;
  if (w < 2 || h < 2) return fallback;

  let data;
  try {
    data = ctx.getImageData(x0, y0, w, h).data;
  } catch {
    return fallback;
  }

  const step = Math.max(1, Math.round(Math.sqrt((w * h) / 6000)));
  const buckets = new Map();
  let total = 0;
  for (let py = 0; py < h; py += step) {
    for (let px = 0; px < w; px += step) {
      const idx = (py * w + px) * 4;
      const r = shade(data[idx]);
      const g = shade(data[idx + 1]);
      const b = shade(data[idx + 2]);
      const key = (r >> 3) * 1024 + (g >> 3) * 32 + (b >> 3);
      let bucket = buckets.get(key);
      if (!bucket) buckets.set(key, (bucket = { n: 0, r: 0, g: 0, b: 0 }));
      bucket.n += 1;
      bucket.r += r;
      bucket.g += g;
      bucket.b += b;
      total += 1;
    }
  }
  if (!total) return fallback;

  let bgBucket = null;
  let fgBucket = null;
  let bestDist = 0;
  buckets.forEach((bucket) => {
    if (!bgBucket || bucket.n > bgBucket.n) bgBucket = bucket;
  });
  if (!bgBucket) return fallback;
  const bg = { r: bgBucket.r / bgBucket.n, g: bgBucket.g / bgBucket.n, b: bgBucket.b / bgBucket.n };
  const minCount = Math.max(3, Math.round(total * 0.02));
  buckets.forEach((bucket) => {
    if (bucket === bgBucket || bucket.n < minCount) return;
    const r = bucket.r / bucket.n;
    const g = bucket.g / bucket.n;
    const b = bucket.b / bucket.n;
    const dist = (r - bg.r) ** 2 + (g - bg.g) ** 2 + (b - bg.b) ** 2;
    if (dist > bestDist) {
      bestDist = dist;
      fgBucket = { r, g, b };
    }
  });

  let fg;
  if (fgBucket && bestDist > 2500) {
    fg = rgbToHex(Math.round(fgBucket.r), Math.round(fgBucket.g), Math.round(fgBucket.b));
  } else {
    fg = bg.r * 0.299 + bg.g * 0.587 + bg.b * 0.114 > 140 ? '#111111' : '#f5f5f5';
  }

  /* Weight estimate: average horizontal stroke run inside the x-height band. */
  let bold = false;
  const bgLum = bg.r * 0.299 + bg.g * 0.587 + bg.b * 0.114;
  const fgLum = bgLum > 140 ? 40 : 220;
  const threshold = (bgLum + fgLum) / 2;
  const rowStart = Math.max(0, Math.floor(h * 0.25));
  const rowEnd = Math.min(h, Math.ceil(h * 0.75));
  let runSum = 0;
  let runCount = 0;
  for (let py = rowStart; py < rowEnd; py += 2) {
    let runLen = 0;
    for (let px = 0; px < w; px += 1) {
      const idx = (py * w + px) * 4;
      const lum = data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114;
      const dark = bgLum > 140 ? lum < threshold : lum > threshold;
      if (dark) {
        runLen += 1;
      } else if (runLen) {
        if (runLen <= run.size * k * 0.45) {
          runSum += runLen;
          runCount += 1;
        }
        runLen = 0;
      }
    }
    if (runLen && runLen <= run.size * k * 0.45) {
      runSum += runLen;
      runCount += 1;
    }
  }
  if (runCount >= 6) bold = runSum / runCount > run.size * k * 0.148;

  return { bg: rgbToHex(Math.round(bg.r), Math.round(bg.g), Math.round(bg.b)), fg, bold };
}

function renderTextLayer() {
  if (!state) return;
  state.pages.forEach((page) => {
    const layer = page.textLayer;
    if (!layer) return;
    layer.innerHTML = '';
    layer.classList.toggle('is-active', !!state.textMode);
    const edits = state.edits.filter((edit) => edit.page === page.number);
    const editedKeys = new Set(edits.map((edit) => edit.runKey).filter(Boolean));

    if (state.textMode) {
      page.textRuns.forEach((run, index) => {
        if (run.key && editedKeys.has(run.key)) return;
        const el = document.createElement('div');
        el.className = 'text-run';
        el.dataset.run = String(index);
        el.style.left = `${((run.x - 1.5) / page.widthPt) * 100}%`;
        el.style.top = `${((run.baseline - run.ascent * run.size - 1.5) / page.heightPt) * 100}%`;
        el.style.width = `${Math.max(run.width + 3, 4) / page.widthPt * 100}%`;
        el.style.height = `${((run.ascent + run.descent) * run.size + 3) / page.heightPt * 100}%`;
        el.title = 'Click to edit this text';
        layer.append(el);
      });
    }

    edits.forEach((edit) => {
      const stack = fontStack(edit.font, edit.bold, edit.italic);
      const coverTop = edit.baseline - edit.ascent * edit.size;
      const cover = document.createElement('div');
      cover.className = 'text-cover';
      cover.dataset.edit = edit.id;
      cover.style.left = `${((edit.left - 1) / page.widthPt) * 100}%`;
      cover.style.top = `${((coverTop - 1) / page.heightPt) * 100}%`;
      cover.style.width = `${(edit.width + 2) / page.widthPt * 100}%`;
      cover.style.height = `${((edit.ascent + edit.descent) * edit.size + 2) / page.heightPt * 100}%`;
      cover.style.background = edit.bg;
      layer.append(cover);

      if (edit.text) {
        const patch = document.createElement('div');
        patch.className = 'text-patch';
        patch.dataset.edit = edit.id;
        patch.style.left = `${(edit.left / page.widthPt) * 100}%`;
        patch.style.top = `${((edit.baseline - fontBaselineRatio(stack.family) * edit.size) / page.heightPt) * 100}%`;
        patch.style.width = `${(Math.max(edit.width, edit.size * 1.2) + 4) / page.widthPt * 100}%`;
        patch.style.fontFamily = stack.family;
        patch.style.fontWeight = stack.weight;
        patch.style.fontStyle = stack.style;
        patch.style.fontSize = `${edit.size * page.scale}px`;
        patch.style.color = edit.color;
        patch.textContent = edit.text;
        layer.append(patch);
      }

      if (state.textMode) {
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'text-remove';
        remove.dataset.removeEdit = edit.id;
        remove.title = 'Restore the original text';
        remove.setAttribute('aria-label', 'Restore the original text');
        remove.textContent = '✕';
        remove.style.left = `${((edit.left + Math.max(edit.width, edit.size * 1.2)) / page.widthPt) * 100}%`;
        remove.style.top = `${((coverTop - 1) / page.heightPt) * 100}%`;
        layer.append(remove);
      }
    });
  });
}

function closeTextEditor(commit, allowEmpty = false) {
  const editor = activeEditor;
  if (!editor) return;
  activeEditor = null;
  if (commit) {
    commitEditor(editor, allowEmpty);
  }
  if (editor.wrap && editor.wrap.parentNode) editor.wrap.remove();
  renderTextLayer();
}

function commitEditor(editor, allowEmpty = false) {
  const text = editor.textarea.value.replace(/\s+$/, '');
  if (editor.edit) {
    editor.edit.text = text;
    editor.edit.bold = editor.bold;
    editor.edit.italic = editor.italic;
    return;
  }
  /* An empty line is a deliberate delete only when the user pressed Enter. */
  if (!text.trim() && !allowEmpty) return;
  const run = editor.run;
  state.edits.push({
    id: `e${nextId++}`,
    page: editor.page.number,
    runKey: run.key,
    left: run.x,
    baseline: run.baseline,
    width: run.width,
    size: run.size,
    ascent: run.ascent,
    descent: run.descent,
    font: run.font,
    bold: editor.bold,
    italic: editor.italic,
    color: editor.colors.fg,
    bg: editor.colors.bg,
    text,
  });
}

function openTextEditor(page, { run = null, edit = null } = {}) {
  closeTextEditor(true);
  const layer = page.textLayer;
  if (!layer) return;

  const base = edit || run;
  const originX = edit ? edit.left : run.x;
  const colors = edit ? { fg: edit.color, bg: edit.bg } : analyzeRun(page, run);
  const coverTop = base.baseline - base.ascent * base.size;

  const wrap = document.createElement('div');
  wrap.className = 'text-edit-wrap';
  wrap.style.left = `${((originX - 1) / page.widthPt) * 100}%`;
  wrap.style.top = `${((coverTop - 1) / page.heightPt) * 100}%`;
  wrap.style.width = `${(Math.max(base.width, base.size * 2.5) + 8) / page.widthPt * 100}%`;

  const bar = document.createElement('div');
  bar.className = 'text-edit-bar';
  const boldBtn = document.createElement('button');
  boldBtn.type = 'button';
  boldBtn.className = 'text-edit-toggle';
  boldBtn.dataset.toggleBold = '';
  boldBtn.textContent = 'B';
  boldBtn.title = 'Bold';
  const italicBtn = document.createElement('button');
  italicBtn.type = 'button';
  italicBtn.className = 'text-edit-toggle';
  italicBtn.dataset.toggleItalic = '';
  italicBtn.textContent = 'I';
  italicBtn.title = 'Italic';
  const fontLabel = document.createElement('span');
  fontLabel.className = 'text-edit-font-label';
  fontLabel.textContent = `${base.font === 'sans' ? 'Helvetica' : base.font === 'serif' ? 'Times' : 'Courier'} · ${Math.round(base.size * 10) / 10} pt`;
  bar.append(boldBtn, italicBtn, fontLabel);

  const textarea = document.createElement('textarea');
  textarea.className = 'text-edit-box';
  textarea.rows = 1;
  textarea.spellcheck = false;
  textarea.value = edit ? edit.text : run.str.replace(/^\s+/, '');
  textarea.style.fontSize = `${base.size * page.scale}px`;

  wrap.append(bar, textarea);
  layer.append(wrap);

  const applyStyle = () => {
    const style = fontStack(base.font, editorState.bold, editorState.italic);
    textarea.style.fontFamily = style.family;
    textarea.style.fontWeight = style.weight;
    textarea.style.fontStyle = style.style;
    textarea.style.color = colors.fg;
    textarea.style.background = colors.bg;
    boldBtn.setAttribute('aria-pressed', String(editorState.bold));
    italicBtn.setAttribute('aria-pressed', String(editorState.italic));
  };

  const editorState = {
    page,
    run,
    edit,
    wrap,
    textarea,
    colors,
    bold: edit ? edit.bold : colors.bold,
    italic: edit ? edit.italic : false,
  };
  activeEditor = editorState;
  applyStyle();

  const autosize = () => {
    textarea.style.height = 'auto';
    const line = Math.max(base.size * page.scale * 1.15, 14);
    textarea.style.height = `${Math.max(textarea.scrollHeight, line)}px`;
  };
  autosize();

  boldBtn.addEventListener('click', () => {
    editorState.bold = !editorState.bold;
    applyStyle();
  });
  italicBtn.addEventListener('click', () => {
    editorState.italic = !editorState.italic;
    applyStyle();
    textarea.focus();
  });

  textarea.addEventListener('input', autosize);
  textarea.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeTextEditor(false);
      return;
    }
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      closeTextEditor(true, true);
    }
  });
  textarea.addEventListener('blur', () => {
    if (activeEditor === editorState) closeTextEditor(true);
  });

  textarea.focus();
  textarea.select();
}

/* ------------------------------------------------------------------ */
/* Dragging                                                            */
/* ------------------------------------------------------------------ */
let drag = null;

pagesEl.addEventListener('pointerdown', (event) => {
  if (!state) return;
  if (event.target.closest('.text-edit-wrap')) return;
  if (event.target.closest('[data-remove-edit]')) return;
  if (state.textMode) {
    const patchEl = event.target.closest('.text-patch');
    if (patchEl) {
      const edit = state.edits.find((entry) => entry.id === patchEl.dataset.edit);
      const page = edit && pageInfo(edit.page);
      if (edit && page) {
        event.preventDefault();
        openTextEditor(page, { edit });
        return;
      }
    }
    const runEl = event.target.closest('.text-run');
    if (runEl) {
      const page = pageInfo(Number(runEl.closest('.editor-page').dataset.page));
      const run = page && page.textRuns[Number(runEl.dataset.run)];
      if (run) {
        event.preventDefault();
        openTextEditor(page, { run });
        return;
      }
    }
  }
  const itemEl = event.target.closest('.edit-item');
  if (itemEl) {
    const item = state.items.find((entry) => entry.id === itemEl.dataset.id);
    const sheet = itemEl.closest('.editor-sheet');
    if (!item || !sheet) return;
    event.preventDefault();
    event.stopPropagation();
    const rect = sheet.getBoundingClientRect();
    selectItem(item.id);
    /* selectItem re-renders the overlay, so re-query the element before capturing pointers. */
    const el = sheet.querySelector(`.edit-item[data-id="${item.id}"]`);
    if (!el) return;
    const elRect = el.getBoundingClientRect();
    drag = {
      item,
      el,
      rect,
      startX: item.x,
      startY: item.y,
      px: event.clientX,
      py: event.clientY,
      maxX: Math.max(0, 1 - elRect.width / rect.width),
      maxY: Math.max(0, 1 - elRect.height / rect.height),
    };
    el.setPointerCapture(event.pointerId);
    return;
  }
  if (event.target.closest('.editor-sheet')) selectItem(null);
});

pagesEl.addEventListener('pointermove', (event) => {
  if (!drag) return;
  const { item, el, rect } = drag;
  item.x = clamp(drag.startX + (event.clientX - drag.px) / rect.width, 0, drag.maxX);
  item.y = clamp(drag.startY + (event.clientY - drag.py) / rect.height, 0, drag.maxY);
  el.style.left = `${item.x * 100}%`;
  el.style.top = `${item.y * 100}%`;
});

const endDrag = () => {
  drag = null;
};
pagesEl.addEventListener('pointerup', endDrag);
pagesEl.addEventListener('pointercancel', endDrag);

pagesEl.addEventListener('click', (event) => {
  const removeBtn = event.target.closest('[data-remove-edit]');
  if (!removeBtn || !state) return;
  closeTextEditor(true);
  state.edits = state.edits.filter((edit) => edit.id !== removeBtn.dataset.removeEdit);
  renderTextLayer();
});

document.addEventListener('keydown', (event) => {
  if (!state || !state.selectedId) return;
  if (event.key !== 'Delete' && event.key !== 'Backspace') return;
  const target = event.target;
  if (target instanceof HTMLElement && target.closest('input, textarea, select, [contenteditable="true"]')) return;
  event.preventDefault();
  removeSelected();
});

/* ------------------------------------------------------------------ */
/* Inspector events                                                    */
/* ------------------------------------------------------------------ */
textInput.addEventListener('input', () => {
  const item = selected();
  if (!item || item.type !== 'text') return;
  item.text = textInput.value;
  renderItems();
});

textSize.addEventListener('input', () => {
  const item = selected();
  if (!item || item.type !== 'text') return;
  item.size = Number(textSize.value);
  textSizeValue.textContent = String(item.size);
  renderItems();
});

colorGroup.addEventListener('click', (event) => {
  const button = event.target.closest('[data-color]');
  const item = selected();
  if (!button || !item || item.type !== 'text') return;
  item.color = button.dataset.color;
  renderInspector();
  renderItems();
});

widthInput.addEventListener('input', () => {
  const item = selected();
  if (!item || item.type === 'text') return;
  item.w = Number(widthInput.value) / 100;
  if (item.type === 'image') {
    const page = pageInfo(item.page);
    item.h = clamp((item.w * (page.widthPt / page.heightPt)) / item.aspect, 0.01, 0.95);
  }
  widthValue.textContent = `${Math.round(item.w * 100)}%`;
  renderItems();
});

heightInput.addEventListener('input', () => {
  const item = selected();
  if (!item || item.type !== 'box') return;
  item.h = Number(heightInput.value) / 100;
  heightValue.textContent = `${Math.round(item.h * 100)}%`;
  renderItems();
});

deleteTextBtn.addEventListener('click', removeSelected);
deleteItemBtn.addEventListener('click', removeSelected);

/* ------------------------------------------------------------------ */
/* Toolbar                                                             */
/* ------------------------------------------------------------------ */
$('[data-add-text]').addEventListener('click', addText);
$('[data-add-box]').addEventListener('click', addBox);
$('[data-add-image]').addEventListener('click', () => imageInput.click());

textModeBtn.addEventListener('click', () => {
  if (!state || !state.pages.length) return;
  const hasRuns = state.pages.some((page) => page.textRuns.length);
  if (!state.textMode && !hasRuns) {
    const rotated = state.pages.some((page) => ((page.rotation % 360) + 360) % 360 !== 0);
    toast(
      rotated
        ? 'Text on a rotated page cannot be edited in place. Add new text instead.'
        : 'No editable text found in the pages shown. If this is a scan, add new text instead.',
      'info',
      5500
    );
    return;
  }
  state.textMode = !state.textMode;
  textModeBtn.setAttribute('aria-pressed', String(state.textMode));
  closeTextEditor(true);
  renderTextLayer();
  hintEl.textContent = state.textMode ? HINT_TEXT : HINT_ADD;
});
imageInput.addEventListener('change', () => {
  addImage(imageInput.files && imageInput.files[0]);
  imageInput.value = '';
});

/* ------------------------------------------------------------------ */
/* Export                                                              */
/* ------------------------------------------------------------------ */
function hexToRgb(PDFLib, hex) {
  const value = hex.replace('#', '');
  return PDFLib.rgb(
    parseInt(value.slice(0, 2), 16) / 255,
    parseInt(value.slice(2, 4), 16) / 255,
    parseInt(value.slice(4, 6), 16) / 255
  );
}

function dataUrlToBytes(url) {
  const base64 = url.split(',')[1] || '';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

function makeMapper(rotation, width, height) {
  return (dx, dy) => {
    if (rotation === 90) return { x: dy, y: dx };
    if (rotation === 180) return { x: width - dx, y: height - dy };
    if (rotation === 270) return { x: width - dy, y: height - dx };
    return { x: dx, y: height - dy };
  };
}

function wrapText(font, text, size, maxWidth) {
  const lines = [];
  text.split(/\r?\n/).forEach((paragraph) => {
    if (!paragraph) {
      lines.push('');
      return;
    }
    const words = paragraph.split(/\s+/).filter(Boolean);
    let line = '';
    words.forEach((word) => {
      const next = line ? `${line} ${word}` : word;
      if (!line || font.widthOfTextAtSize(next, size) <= maxWidth) {
        line = next;
      } else {
        lines.push(line);
        line = word;
      }
    });
    if (line) lines.push(line);
  });
  return lines;
}

async function exportPdf() {
  if (!state) return;
  if (!state.items.length && !state.edits.length) {
    toast('Edit some text or add a text, image or box before exporting.', 'warn');
    return;
  }
  const badItem = state.items.find((item) => item.type === 'text' && WINANSI_ONLY.test(item.text));
  const badEdit = state.edits.find((edit) => edit.text && WINANSI_ONLY.test(edit.text));
  if (badItem || badEdit) {
    toast('The built-in fonts only support Latin characters. Remove emoji or non-Latin text and try again.', 'error', 5500);
    if (badItem) selectItem(badItem.id);
    return;
  }

  setBusy(exportBtn, true);
  statusEl.textContent = 'Building the edited PDF…';
  try {
    const PDFLib = await loadPdfLib();
    const { PDFDocument, StandardFonts, degrees } = PDFLib;
    const doc = await PDFDocument.load(state.bytes.slice(), { updateMetadata: false });
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const imageCache = new Map();
    const editFonts = new Map();

    const editFont = async (family, bold, italic) => {
      const key = `${family}|${bold}|${italic}`;
      let embedded = editFonts.get(key);
      if (!embedded) {
        const names = STANDARD_FONT_NAMES[family] || STANDARD_FONT_NAMES.sans;
        const name = bold && italic ? names.both : bold ? names.bold : italic ? names.italic : names.regular;
        embedded = await doc.embedFont(StandardFonts[name]);
        editFonts.set(key, embedded);
      }
      return embedded;
    };

    for (const item of state.items) {
      const info = pageInfo(item.page);
      if (!info) continue;
      const page = doc.getPage(info.index);
      const { width, height } = page.getSize();
      const rotation = ((page.getRotation().angle % 360) + 360) % 360;
      const odd = rotation === 90 || rotation === 270;
      const dw = odd ? height : width;
      const dh = odd ? width : height;
      const map = makeMapper(rotation, width, height);

      if (item.type === 'text') {
        const color = hexToRgb(PDFLib, item.color);
        const lineHeight = item.size * 1.25;
        const lines = item.text.split('\n');
        lines.forEach((line, lineIndex) => {
          if (!line) return;
          const dx = item.x * dw;
          const dy = item.y * dh + item.size * 0.84 + lineIndex * lineHeight;
          const point = map(dx, dy);
          page.drawText(line, {
            x: point.x,
            y: point.y,
            size: item.size,
            font,
            color,
            rotate: degrees(rotation),
          });
        });
        continue;
      }

      const displayW = item.w * dw;
      const displayH = item.h * dh;
      const center = map(item.x * dw + displayW / 2, item.y * dh + displayH / 2);
      /* The viewer's clockwise page rotation cancels drawImage/rectangle's
         counter-clockwise rotation, so displayed extents equal user extents. */
      const userW = displayW;
      const userH = displayH;
      const rad = (rotation * Math.PI) / 180;
      const halfX = (userW / 2) * Math.cos(rad) - (userH / 2) * Math.sin(rad);
      const halfY = (userW / 2) * Math.sin(rad) + (userH / 2) * Math.cos(rad);
      const anchor = { x: center.x - halfX, y: center.y - halfY };

      if (item.type === 'image') {
        let image = imageCache.get(item.imgDataUrl);
        if (!image) {
          image = await doc.embedPng(dataUrlToBytes(item.imgDataUrl));
          imageCache.set(item.imgDataUrl, image);
        }
        page.drawImage(image, {
          x: anchor.x,
          y: anchor.y,
          width: userW,
          height: userH,
          rotate: degrees(rotation),
        });
      } else {
        page.drawRectangle({
          x: anchor.x,
          y: anchor.y,
          width: userW,
          height: userH,
          rotate: degrees(rotation),
          color: PDFLib.rgb(1, 1, 1),
        });
      }
    }

    for (const edit of state.edits) {
      const info = pageInfo(edit.page);
      if (!info) continue;
      const page = doc.getPage(info.index);
      const { width, height } = page.getSize();
      const rotation = ((page.getRotation().angle % 360) + 360) % 360;
      const map = makeMapper(rotation, width, height);

      /* Edit geometry is stored in displayed page points, unlike the
         fraction-based items above, so nothing is rescaled here. */
      const coverX = edit.left - 1;
      const coverY = edit.baseline - edit.ascent * edit.size - 1;
      const coverW = Math.max(edit.width + 2, edit.size * 0.8);
      const coverH = (edit.ascent + edit.descent) * edit.size + 2;
      const center = map(coverX + coverW / 2, coverY + coverH / 2);
      const rad = (rotation * Math.PI) / 180;
      const halfX = (coverW / 2) * Math.cos(rad) - (coverH / 2) * Math.sin(rad);
      const halfY = (coverW / 2) * Math.sin(rad) + (coverH / 2) * Math.cos(rad);
      page.drawRectangle({
        x: center.x - halfX,
        y: center.y - halfY,
        width: coverW,
        height: coverH,
        rotate: degrees(rotation),
        color: hexToRgb(PDFLib, edit.bg),
      });

      if (!edit.text) continue;

      const textFont = await editFont(edit.font, edit.bold, edit.italic);
      const color = hexToRgb(PDFLib, edit.color);
      const lines = wrapText(textFont, edit.text, edit.size, Math.max(edit.width, edit.size * 1.5));
      const lineStep = edit.size * 1.22;
      lines.forEach((line, index) => {
        if (!line) return;
        const point = map(edit.left, edit.baseline + index * lineStep);
        page.drawText(line, {
          x: point.x,
          y: point.y,
          size: edit.size,
          font: textFont,
          color,
          rotate: degrees(rotation),
        });
      });
    }

    const output = await doc.save();
    const blob = new Blob([output], { type: 'application/pdf' });
    const name = `${fileBaseName(state.file.name)}-edited.pdf`;
    downloadBlob(blob, name);

    const applied = state.items.length + state.edits.length;
    const pagesEdited = new Set([...state.items.map((item) => item.page), ...state.edits.map((edit) => edit.page)]).size;
    resultEl.hidden = false;
    resultEl.innerHTML = `<div class="panel">
      <div class="result-grid" style="margin-bottom:12px">
        <div class="stat">
          <span class="stat-label">Edits applied</span>
          <span class="stat-value">${applied}</span>
        </div>
        <div class="stat">
          <span class="stat-label">Pages with edits</span>
          <span class="stat-value">${pagesEdited}</span>
        </div>
        <div class="stat stat--accent">
          <span class="stat-label">New file size</span>
          <span class="stat-value">${formatBytes(blob.size)}</span>
        </div>
      </div>
      <p class="result-note">Downloaded as <strong>${escapeHtml(name)}</strong>. The original file was not modified.</p>
    </div>`;
    statusEl.textContent = '';
    toast('Edited PDF exported.', 'success');
  } catch (error) {
    statusEl.textContent = '';
    const message = /encrypt|password/i.test(String(error.message))
      ? 'This PDF is password-protected. Unlock it and reopen the file.'
      : `The PDF could not be written. ${error.message || ''}`.trim();
    toast(message, 'error', 5000);
  } finally {
    setBusy(exportBtn, false);
  }
}

exportBtn.addEventListener('click', exportPdf);

/* ------------------------------------------------------------------ */
/* Reset                                                               */
/* ------------------------------------------------------------------ */
function resetEditor() {
  loadToken += 1;
  state = null;
  activeEditor = null;
  nextId = 1;
  textModeBtn.setAttribute('aria-pressed', 'false');
  hintEl.textContent = HINT_ADD;
  pagesEl.innerHTML = '';
  editorEl.hidden = true;
  inspector.hidden = true;
  loadingEl.hidden = true;
  statusEl.textContent = '';
  fileLabel.textContent = '';
  fileMeta.textContent = '';
  resetResult();
  clearError();
  input.value = '';
}

resetBtn.addEventListener('click', resetEditor);
removeBtn.addEventListener('click', resetEditor);

/* Keep text sized correctly when the page width changes. */
let resizeFrame = 0;
window.addEventListener('resize', () => {
  if (!state || resizeFrame) return;
  resizeFrame = requestAnimationFrame(() => {
    resizeFrame = 0;
    state.pages.forEach((page) => {
      page.scale = page.sheet.clientWidth ? page.sheet.clientWidth / page.widthPt : page.scale;
    });
    closeTextEditor(true);
    renderItems();
    renderTextLayer();
  });
});

attachDropzone(dropzone, input, openFile);
