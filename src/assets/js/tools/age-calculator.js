import { $, formatNumber } from '../ui.js';

const dobInput = $('[data-dob]');
const atInput = $('[data-at]');
const calcBtn = $('[data-calc]');
const resetBtn = $('[data-reset]');
const ageEl = $('[data-age]');
const caption = $('[data-caption]');
const totalDaysEl = $('[data-total-days]');
const totalWeeksEl = $('[data-total-weeks]');
const totalMonthsEl = $('[data-total-months]');
const nextBirthdayEl = $('[data-next-birthday]');

function todayValue() {
  const now = new Date();
  const pad = (value) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function parseDate(value) {
  if (!value) return null;
  const [year, month, day] = value.split('-').map(Number);
  if (!year || !month || !day) return null;
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  date.setHours(0, 0, 0, 0);
  return date;
}

function reset() {
  ageEl.textContent = '—';
  caption.textContent = 'Enter a date of birth to see the exact age in years, months and days.';
  [totalDaysEl, totalWeeksEl, totalMonthsEl, nextBirthdayEl].forEach((el) => (el.textContent = '—'));
}

function calculate() {
  const dob = parseDate(dobInput.value);
  const at = parseDate(atInput.value);
  if (!dob) {
    reset();
    caption.textContent = 'Choose a valid date of birth first.';
    return;
  }
  if (!at) {
    reset();
    caption.textContent = 'Choose a valid “calculate age on” date.';
    return;
  }
  if (dob > at) {
    reset();
    caption.textContent = 'The date of birth must come before the calculation date.';
    return;
  }

  const addMonths = (date, count) => {
    const base = new Date(date.getFullYear(), date.getMonth() + count, 1);
    const lastDay = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
    base.setDate(Math.min(date.getDate(), lastDay));
    base.setHours(0, 0, 0, 0);
    return base;
  };

  let years = at.getFullYear() - dob.getFullYear();
  let anchor = addMonths(dob, years * 12);
  if (anchor > at) {
    years -= 1;
    anchor = addMonths(dob, years * 12);
  }
  let months = 0;
  while (months < 11 && addMonths(anchor, months + 1) <= at) months += 1;
  const dayAnchor = addMonths(anchor, months);
  const days = Math.round((at - dayAnchor) / 86400000);

  const msPerDay = 86400000;
  const totalDays = Math.round((at - dob) / msPerDay);
  const totalWeeks = Math.floor(totalDays / 7);
  const totalMonths = years * 12 + months;

  const bornWeekday = new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(dob);

  // Next birthday relative to the calculation date.
  let next = new Date(at.getFullYear(), dob.getMonth(), dob.getDate());
  if (next < at) next = new Date(at.getFullYear() + 1, dob.getMonth(), dob.getDate());
  const daysToBirthday = Math.round((next - at) / msPerDay);

  ageEl.textContent = `${years} ${years === 1 ? 'year' : 'years'}, ${months} ${
    months === 1 ? 'month' : 'months'
  }, ${days} ${days === 1 ? 'day' : 'days'}`;
  caption.textContent =
    totalDays === 0
      ? `That is today — you were born on a ${bornWeekday}.`
      : `You were born on a ${bornWeekday}. ${
          daysToBirthday === 0
            ? 'Today is your birthday.'
            : `Your next birthday is in ${formatNumber(daysToBirthday, 0)} ${
                daysToBirthday === 1 ? 'day' : 'days'
              }.`
        }`;
  totalDaysEl.textContent = formatNumber(totalDays, 0);
  totalWeeksEl.textContent = formatNumber(totalWeeks, 0);
  totalMonthsEl.textContent = formatNumber(totalMonths, 0);
  nextBirthdayEl.textContent =
    daysToBirthday === 0 ? 'Today' : `${formatNumber(daysToBirthday, 0)} days`;
}

calcBtn.addEventListener('click', calculate);
dobInput.addEventListener('change', calculate);
atInput.addEventListener('change', calculate);
resetBtn.addEventListener('click', () => {
  dobInput.value = '';
  atInput.value = todayValue();
  reset();
  dobInput.focus();
});

atInput.value = todayValue();
if (dobInput.value) calculate();
