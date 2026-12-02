import { $, bindCopy, formatNumber } from '../ui.js';

const textarea = $('[data-text]');
const copyBtn = $('[data-copy]');
const clearBtn = $('[data-clear]');

const outputs = {
  words: $('[data-words]'),
  chars: $('[data-chars]'),
  charsNoSpace: $('[data-chars-nospace]'),
  sentences: $('[data-sentences]'),
  paragraphs: $('[data-paragraphs]'),
  lines: $('[data-lines]'),
  reading: $('[data-reading]'),
  speaking: $('[data-speaking]'),
};

function timeLabel(words, perMinute) {
  if (!words) return '0 min';
  const minutes = words / perMinute;
  if (minutes < 1) return `${Math.max(1, Math.round(minutes * 60))} sec`;
  if (minutes < 60) return `${formatNumber(minutes, 1)} min`;
  const hours = Math.floor(minutes / 60);
  const rest = Math.round(minutes % 60);
  return `${hours} h ${rest} min`;
}

function update() {
  const text = textarea.value;
  const trimmed = text.trim();

  const words = trimmed
    ? (trimmed.match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu) || []).length
    : 0;
  const characters = [...text].length;
  const noSpaces = [...text.replace(/\s/g, '')].length;
  const sentences = trimmed
    ? (trimmed.match(/[^.!?…。！？]+[.!?…。！？]+|[^.!?…。！？]+$/gu) || []).filter((part) =>
        /[\p{L}\p{N}]/u.test(part)
      ).length
    : 0;
  const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter((part) => part.trim()).length : 0;
  const lines = text ? text.split('\n').length : 0;

  outputs.words.textContent = formatNumber(words, 0);
  outputs.chars.textContent = formatNumber(characters, 0);
  outputs.charsNoSpace.textContent = formatNumber(noSpaces, 0);
  outputs.sentences.textContent = formatNumber(sentences, 0);
  outputs.paragraphs.textContent = formatNumber(paragraphs, 0);
  outputs.lines.textContent = formatNumber(lines, 0);
  outputs.reading.textContent = timeLabel(words, 200);
  outputs.speaking.textContent = timeLabel(words, 130);
}

textarea.addEventListener('input', update);
clearBtn.addEventListener('click', () => {
  textarea.value = '';
  textarea.focus();
  update();
});
bindCopy(copyBtn, () => textarea.value);

update();
