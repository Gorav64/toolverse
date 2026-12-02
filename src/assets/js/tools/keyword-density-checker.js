import { $, bindCopy, debounce, toast } from '../ui.js';

const textEl = $('[data-text]');
const phraseEl = $('[data-phrase]');
const stopEl = $('[data-stopwords]');
const statusEl = $('[data-status]');
const totalEl = $('[data-total]');
const uniqueEl = $('[data-unique]');
const topEl = $('[data-top]');
const listEl = $('[data-list]');
const copyBtn = $('[data-copy]');
const clearBtn = $('[data-clear]');

const STOP_WORDS = new Set([
  'a', 'about', 'after', 'again', 'against', 'all', 'also', 'am', 'an', 'and', 'any', 'are', 'as',
  'at', 'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by', 'can',
  'did', 'do', 'does', 'doing', 'don', 'down', 'during', 'each', 'few', 'for', 'from', 'further',
  'had', 'has', 'have', 'having', 'he', 'her', 'here', 'hers', 'herself', 'him', 'himself', 'his',
  'how', 'i', 'if', 'in', 'into', 'is', 'it', 'its', 'itself', 'just', 'more', 'most', 'my',
  'myself', 'no', 'nor', 'not', 'now', 'of', 'off', 'on', 'once', 'only', 'or', 'other', 'our',
  'ours', 'ourselves', 'out', 'over', 'own', 'same', 'she', 'should', 'so', 'some', 'such', 'than',
  'that', 'the', 'their', 'theirs', 'them', 'themselves', 'then', 'there', 'these', 'they', 'this',
  'those', 'through', 'to', 'too', 'under', 'until', 'up', 'very', 'was', 'we', 'were', 'what',
  'when', 'where', 'which', 'while', 'who', 'whom', 'why', 'will', 'with', 'you', 'your', 'yours',
  'yourself', 'yourselves',
]);

function tokenise(text) {
  const matches = text.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || [];
  return matches
    .map((token) => token.replace(/^['’-]+|['’-]+$/g, ''))
    .filter((token) => token.length > 0);
}

function topPhrases(tokens, size) {
  const counts = new Map();
  if (tokens.length < size) return { counts, total: 0 };
  for (let i = 0; i <= tokens.length - size; i += 1) {
    const phrase = tokens.slice(i, i + size).join(' ');
    counts.set(phrase, (counts.get(phrase) || 0) + 1);
  }
  return { counts, total: tokens.length - size + 1 };
}

function reportRows(entries) {
  return entries.map(([phrase, count, percent]) => `${phrase}\t${count}\t${percent.toFixed(2)}%`).join('\n');
}

let lastReport = '';

function analyse() {
  const text = textEl.value;
  const tokens = tokenise(text);
  const size = Number(phraseEl.value);
  const working = stopEl.checked ? tokens.filter((token) => !STOP_WORDS.has(token)) : tokens;

  totalEl.textContent = tokens.length.toLocaleString();
  uniqueEl.textContent = new Set(tokens).size.toLocaleString();
  listEl.textContent = '';

  if (!tokens.length) {
    statusEl.textContent = 'Paste text to begin.';
    topEl.textContent = '—';
    lastReport = '';
    return;
  }

  const { counts, total: totalPhrases } = topPhrases(working, size);
  if (!totalPhrases) {
    statusEl.textContent = 'The text is shorter than the selected phrase length.';
    topEl.textContent = '—';
    lastReport = '';
    return;
  }

  const entries = [...counts.entries()]
    .map(([phrase, count]) => [phrase, count, (count / totalPhrases) * 100])
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 15);

  statusEl.textContent = `${working.length.toLocaleString()} words analysed · ${size}-word phrases · ${stopEl.checked ? 'stop words skipped' : 'all words counted'}`;
  topEl.textContent = entries.length ? `${entries[0][2].toFixed(1)}%` : '—';

  const maxCount = entries.length ? entries[0][1] : 1;
  entries.forEach(([phrase, count, percent], index) => {
    const row = document.createElement('div');
    row.style.cssText =
      'display:grid;grid-template-columns:24px minmax(0,1fr) 64px 64px;gap:10px;align-items:center;padding:8px 10px;border:1px solid var(--line);border-radius:9px;font-size:14px';
    const rank = document.createElement('span');
    rank.textContent = String(index + 1);
    rank.style.cssText = 'color:var(--dim);font-size:12px';
    const phraseSpan = document.createElement('span');
    phraseSpan.textContent = phrase;
    phraseSpan.style.cssText = 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--text)';
    const countEl = document.createElement('span');
    countEl.textContent = `${count}×`;
    countEl.style.cssText = 'color:var(--muted);font-size:13px;text-align:right';
    const percentEl = document.createElement('span');
    percentEl.textContent = `${percent.toFixed(2)}%`;
    percentEl.style.cssText = 'color:var(--cyan);font-size:13px;text-align:right';
    row.append(rank, phraseSpan, countEl, percentEl);
    row.title = `${phrase} — ${count} occurrences (${percent.toFixed(2)}%)`;
    row.style.background = `linear-gradient(90deg, rgba(34,211,238,${0.06 + 0.1 * (count / maxCount)}) 0%, transparent 70%)`;
    listEl.appendChild(row);
  });

  lastReport = `Keyword density report\nWords: ${tokens.length} · Unique: ${new Set(tokens).size} · Phrase length: ${size}\n\nPhrase\tCount\tShare\n${reportRows(entries)}`;
}

const scheduled = debounce(analyse, 200);
textEl.addEventListener('input', scheduled);
phraseEl.addEventListener('change', analyse);
stopEl.addEventListener('change', analyse);

bindCopy(copyBtn, () => lastReport);
clearBtn.addEventListener('click', () => {
  textEl.value = '';
  analyse();
  toast('Text cleared.', 'info', 1800);
});

analyse();
