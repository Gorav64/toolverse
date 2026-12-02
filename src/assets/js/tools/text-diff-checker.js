import { $, bindCopy, debounce, toast } from '../ui.js';

const aEl = $('[data-a]');
const bEl = $('[data-b]');
const ignoreSpace = $('[data-ignore-space]');
const outEl = $('[data-diff]');
const addedEl = $('[data-added]');
const removedEl = $('[data-removed]');
const sameEl = $('[data-same]');
const copyBtn = $('[data-copy]');
const clearBtn = $('[data-clear]');

const MAX_CELLS = 2_000_000;

function linesOf(text) {
  if (!text) return [];
  return text.replace(/\r\n?/g, '\n').split('\n');
}

function normalise(line) {
  if (!ignoreSpace.checked) return line;
  return line.trim().replace(/\s+/g, ' ');
}

function compare(aLines, bLines) {
  const n = aLines.length;
  const m = bLines.length;
  if (n * m > MAX_CELLS) return null;
  const a = aLines.map(normalise);
  const b = bLines.map(normalise);

  const table = new Array(n + 1);
  for (let i = 0; i <= n; i += 1) table[i] = new Uint32Array(m + 1);
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      table[i][j] =
        a[i] === b[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
    }
  }

  const ops = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      ops.push({ type: 'same', text: bLines[j] });
      i += 1;
      j += 1;
    } else if (table[i + 1][j] >= table[i][j + 1]) {
      ops.push({ type: 'del', text: aLines[i] });
      i += 1;
    } else {
      ops.push({ type: 'add', text: bLines[j] });
      j += 1;
    }
  }
  while (i < n) {
    ops.push({ type: 'del', text: aLines[i] });
    i += 1;
  }
  while (j < m) {
    ops.push({ type: 'add', text: bLines[j] });
    j += 1;
  }
  return ops;
}

function renderRows(ops) {
  outEl.textContent = '';
  if (!ops.length) {
    const empty = document.createElement('span');
    empty.style.color = 'var(--muted)';
    empty.textContent = 'Paste text in both panels to see the differences.';
    outEl.appendChild(empty);
    return;
  }
  const styleFor = {
    add: { background: 'rgba(52, 211, 153, 0.13)', color: '#6ee7b7', prefix: '+ ' },
    del: { background: 'rgba(251, 113, 133, 0.13)', color: '#fda4af', prefix: '- ' },
    same: { background: 'transparent', color: 'var(--muted)', prefix: '  ' },
  };
  const fragment = document.createDocumentFragment();
  ops.forEach((op) => {
    const row = document.createElement('div');
    const style = styleFor[op.type];
    row.textContent = `${style.prefix}${op.text}`;
    row.style.cssText = `background:${style.background};color:${style.color};padding:1px 6px;border-radius:4px;white-space:pre-wrap;word-break:break-word;`;
    fragment.appendChild(row);
  });
  outEl.appendChild(fragment);
}

function update() {
  const aLines = linesOf(aEl.value);
  const bLines = linesOf(bEl.value);
  if (!aLines.length && !bLines.length) {
    addedEl.textContent = '0';
    removedEl.textContent = '0';
    sameEl.textContent = '0';
    renderRows([]);
    return;
  }
  const ops = compare(aLines, bLines);
  if (!ops) {
    addedEl.textContent = '—';
    removedEl.textContent = '—';
    sameEl.textContent = '—';
    outEl.textContent = 'This text is too large to compare safely in one pass. Try a smaller selection or split the document.';
    return;
  }
  addedEl.textContent = String(ops.filter((op) => op.type === 'add').length);
  removedEl.textContent = String(ops.filter((op) => op.type === 'del').length);
  sameEl.textContent = String(ops.filter((op) => op.type === 'same').length);
  renderRows(ops);
}

const scheduled = debounce(update, 180);
aEl.addEventListener('input', scheduled);
bEl.addEventListener('input', scheduled);
ignoreSpace.addEventListener('change', update);

function diffText() {
  return [...outEl.children]
    .map((row) => row.textContent)
    .join('\n');
}

bindCopy(copyBtn, diffText);
clearBtn.addEventListener('click', () => {
  aEl.value = '';
  bEl.value = '';
  update();
  toast('Both panels cleared.', 'info', 1800);
});

update();
