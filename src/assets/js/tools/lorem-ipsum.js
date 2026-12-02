import { $, bindCopy, downloadTextFile, formatNumber, toast } from '../ui.js';

const paragraphsInput = $('[data-paragraphs]');
const sentencesInput = $('[data-sentences]');
const classicOption = $('[data-classic]');
const htmlOption = $('[data-html]');
const output = $('[data-output]');
const stats = $('[data-stats]');
const generateBtn = $('[data-generate]');
const copyBtn = $('[data-copy]');
const downloadBtn = $('[data-download]');

const CLASSIC =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.';

const WORDS = (
  'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore ' +
  'magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat ' +
  'duis aute irure in reprehenderit voluptate velit esse cillum eu fugiat nulla pariatur excepteur sint occaecat ' +
  'cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum curabitur pretium tincidunt ' +
  'lacus nulla gravida orci a odio porttitor vulputate integer lacinia vitae semper feugiat nunc mauris vitae ' +
  'ultrices leo sed turpis tincidunt id aliquet risus'
).split(' ');

const OPENERS = ['Sed ut', 'Ut enim', 'Duis aute', 'Excepteur', 'Nam libero', 'Curabitur', 'Vestibulum', 'Integer'];

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomSentence() {
  const length = randomInt(7, 16);
  const opener = OPENERS[randomInt(0, OPENERS.length - 1)];
  const words = [opener.toLocaleLowerCase()];
  for (let i = 0; i < length; i += 1) words.push(WORDS[randomInt(0, WORDS.length - 1)]);
  let sentence = words.join(' ');
  if (Math.random() > 0.55) {
    const commaAt = randomInt(4, Math.max(4, words.length - 2));
    const pieces = sentence.split(' ');
    pieces[commaAt] += ',';
    sentence = pieces.join(' ');
  }
  return sentence.charAt(0).toLocaleUpperCase() + sentence.slice(1) + '.';
}

function build() {
  const paragraphs = Math.min(20, Math.max(1, Number(paragraphsInput.value) || 1));
  const sentences = Math.min(12, Math.max(1, Number(sentencesInput.value) || 1));
  const blocks = [];
  for (let p = 0; p < paragraphs; p += 1) {
    const lines = [];
    for (let s = 0; s < sentences; s += 1) {
      if (p === 0 && s === 0 && classicOption.checked) lines.push(CLASSIC);
      else lines.push(randomSentence());
    }
    blocks.push(lines.join(' '));
  }
  const text = blocks.join('\n\n');
  const html = blocks.map((block) => `<p>${block}</p>`).join('\n');
  output.value = htmlOption.checked ? html : text;
  const words = (text.match(/[\p{L}\p{N}]+/gu) || []).length;
  stats.textContent = `${formatNumber(words, 0)} words · ${paragraphs} ${
    paragraphs === 1 ? 'paragraph' : 'paragraphs'
  }${htmlOption.checked ? ' · HTML paragraph tags included' : ''}`;
}

generateBtn.addEventListener('click', build);
[paragraphsInput, sentencesInput].forEach((input) => input.addEventListener('input', build));
[classicOption, htmlOption].forEach((option) => option.addEventListener('change', build));
bindCopy(copyBtn, () => output.value);
downloadBtn.addEventListener('click', () => {
  if (!output.value) {
    toast('Generate some text first.', 'warn');
    return;
  }
  downloadTextFile(output.value, htmlOption.checked ? 'toolverse-lorem.html' : 'toolverse-lorem.txt', htmlOption.checked ? 'text/html;charset=utf-8' : 'text/plain;charset=utf-8');
});

build();
