import { $, $$, escapeHtml, debounce } from './ui.js';

const body = document.body;

/* ------------------------------------------------------------------ */
/* Footer year                                                         */
/* ------------------------------------------------------------------ */
$$('[data-year]').forEach((el) => {
  el.textContent = String(new Date().getFullYear());
});

/* ------------------------------------------------------------------ */
/* Header + mobile navigation                                          */
/* ------------------------------------------------------------------ */
const header = $('[data-header]');
const navToggle = $('[data-nav-toggle]');
const mobileNav = $('#mobile-nav');
const navBackdrop = $('[data-nav-close]');

const updateHeader = () => header && header.classList.toggle('is-scrolled', window.scrollY > 8);
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

function setNav(open) {
  if (!navToggle || !mobileNav) return;
  body.classList.toggle('nav-open', open);
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  mobileNav.hidden = !open;
  if (navBackdrop) navBackdrop.hidden = !open;
}

navToggle?.addEventListener('click', () => setNav(!body.classList.contains('nav-open')));
navBackdrop?.addEventListener('click', () => setNav(false));
mobileNav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setNav(false)));

/* ------------------------------------------------------------------ */
/* Search index                                                        */
/* ------------------------------------------------------------------ */
let searchEntries = null;
let searchPromise = null;

function getSearchEntries() {
  if (searchEntries) return Promise.resolve(searchEntries);
  if (!searchPromise) {
    searchPromise = fetch('/assets/search-index.json', { cache: 'force-cache' })
      .then((res) => {
        if (!res.ok) throw new Error('Search index unavailable');
        return res.json();
      })
      .then((data) => {
        searchEntries = Array.isArray(data) ? data : [];
        return searchEntries;
      })
      .catch(() => {
        searchEntries = [];
        return searchEntries;
      });
  }
  return searchPromise;
}

if ('requestIdleCallback' in window) {
  window.requestIdleCallback(() => getSearchEntries());
} else {
  window.setTimeout(() => getSearchEntries(), 1200);
}

function scoreEntry(entry, query) {
  const title = entry.title.toLowerCase();
  const keywords = String(entry.keywords || '').toLowerCase();
  const description = String(entry.description || '').toLowerCase();
  const category = String(entry.category || '').toLowerCase();
  if (title === query) return 100;
  if (title.startsWith(query)) return 90;
  if (title.includes(query)) return 76;
  if (keywords.includes(query)) return 62;
  if (description.includes(query)) return 42;
  if (category.includes(query)) return 28;
  return 0;
}

function highlight(text, query) {
  const value = String(text ?? '');
  const q = query.trim();
  if (!q) return escapeHtml(value);
  const index = value.toLowerCase().indexOf(q.toLowerCase());
  if (index < 0) return escapeHtml(value);
  return `${escapeHtml(value.slice(0, index))}<mark>${escapeHtml(value.slice(index, index + q.length))}</mark>${escapeHtml(
    value.slice(index + q.length)
  )}`;
}

function resultRow(entry, query, index) {
  return `<a class="search-result" href="${entry.url}" data-search-index="${index}">
    <span class="search-result-icon"><svg class="icon" aria-hidden="true"><use href="#i-${entry.icon}"></use></svg></span>
    <span class="search-result-main"><strong>${highlight(entry.title, query)}</strong><span>${escapeHtml(
      entry.description
    )}</span></span>
    <span class="search-result-type">${entry.type === 'tool' ? 'Tool' : 'Category'}</span>
  </a>`;
}

/* ------------------------------------------------------------------ */
/* Search palette                                                      */
/* ------------------------------------------------------------------ */
const modal = $('[data-search-modal]');
const searchInput = $('[data-search-input]');
const searchResults = $('[data-search-results]');
let currentList = [];
let selectedIndex = -1;
let lastFocus = null;

function emptySearchState(query) {
  return `<div class="search-empty">
    <svg class="icon" aria-hidden="true"><use href="#i-search"></use></svg>
    <strong>No tools found for “${escapeHtml(query)}”</strong>
    <p>Try a shorter word, or browse the full collection of PDF, image, text and calculator tools.</p>
    <div class="search-empty-suggestions">
      <a href="/tools">Browse all tools</a>
      <a href="/categories/pdf-tools">PDF tools</a>
      <a href="/categories/image-tools">Image tools</a>
      <a href="/categories/calculator-tools">Calculators</a>
    </div>
  </div>`;
}

function renderSearch(query = '') {
  if (!searchResults) return;
  const q = query.trim();
  const normalized = q.toLowerCase();
  selectedIndex = -1;

  if (!searchEntries) {
    currentList = [];
    searchResults.innerHTML = `<div class="search-empty"><strong>Loading tools…</strong><p>The search index is being loaded.</p></div>`;
    return;
  }

  if (!normalized) {
    const popular = searchEntries.filter((entry) => entry.popular).slice(0, 5);
    const cats = searchEntries.filter((entry) => entry.type === 'category').slice(0, 4);
    currentList = [...popular, ...cats];
    searchResults.innerHTML = `
      <p class="search-group-label">Popular tools</p>
      ${popular.map((entry, index) => resultRow(entry, '', index)).join('')}
      <p class="search-group-label">Browse categories</p>
      ${cats.map((entry, index) => resultRow(entry, '', popular.length + index)).join('')}`;
    return;
  }

  const matches = searchEntries
    .map((entry) => ({ entry, score: scoreEntry(entry, normalized) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title))
    .slice(0, 9)
    .map((item) => item.entry);

  currentList = matches;

  if (!matches.length) {
    searchResults.innerHTML = emptySearchState(q);
    return;
  }

  searchResults.innerHTML = `<p class="search-group-label">${matches.length} ${
    matches.length === 1 ? 'result' : 'results'
  }</p>${matches.map((entry, index) => resultRow(entry, q, index)).join('')}`;
}

function updateSelection() {
  $$('[data-search-index]', searchResults).forEach((el) => {
    const isSelected = Number(el.dataset.searchIndex) === selectedIndex;
    el.classList.toggle('is-selected', isSelected);
    if (isSelected) el.scrollIntoView({ block: 'nearest' });
  });
}

function moveSelection(delta) {
  if (!currentList.length) return;
  selectedIndex = (selectedIndex + delta + currentList.length) % currentList.length;
  updateSelection();
}

function openSearch(initial = '') {
  if (!modal) return;
  lastFocus = document.activeElement;
  modal.hidden = false;
  body.classList.add('search-open');
  if (searchInput) searchInput.value = initial;
  renderSearch(initial);
  window.setTimeout(() => {
    searchInput?.focus();
    searchInput?.select();
  }, 10);
  if (!searchEntries) {
    getSearchEntries().then(() => {
      if (!modal.hidden) renderSearch(searchInput?.value || '');
    });
  }
}

function closeSearch() {
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  body.classList.remove('search-open');
  if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
}

$$('[data-search-open]').forEach((button) => button.addEventListener('click', () => openSearch()));
$$('[data-search-close]').forEach((el) => el.addEventListener('click', closeSearch));

searchInput?.addEventListener('input', () => renderSearch(searchInput.value));
searchInput?.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    moveSelection(1);
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    moveSelection(-1);
  } else if (event.key === 'Enter') {
    const target = currentList[selectedIndex >= 0 ? selectedIndex : 0];
    if (target) {
      event.preventDefault();
      window.location.href = target.url;
    }
  }
});

/* ------------------------------------------------------------------ */
/* Hero search                                                         */
/* ------------------------------------------------------------------ */
const heroForm = $('[data-hero-search]');
const heroInput = $('[data-hero-search-input]');
const heroResults = $('[data-hero-search-results]');
let heroMatches = [];

function renderHeroSuggestions() {
  if (!heroInput || !heroResults) return;
  const q = heroInput.value.trim();
  if (!q) {
    heroResults.hidden = true;
    heroResults.innerHTML = '';
    heroMatches = [];
    return;
  }
  if (!searchEntries) {
    heroResults.hidden = false;
    heroResults.innerHTML = '<p class="search-group-label">Search is warming up…</p>';
    getSearchEntries().then(() => {
      if (heroInput.value.trim()) renderHeroSuggestions();
    });
    return;
  }
  heroMatches = searchEntries
    .map((entry) => ({ entry, score: scoreEntry(entry, q.toLowerCase()) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title))
    .slice(0, 6)
    .map((item) => item.entry);

  heroResults.hidden = false;
  heroResults.innerHTML = heroMatches.length
    ? `<p class="search-group-label">Suggestions</p>${heroMatches
        .map((entry, index) => resultRow(entry, q, index))
        .join('')}<a class="search-all-link" href="/tools">See all tools</a>`
    : `<div class="search-empty"><strong>No tools found for “${escapeHtml(q)}”</strong><p>Try “PDF”, “image”, “text”, “BMI” or <a href="/tools">browse all tools</a>.</p></div>`;
}

heroInput?.addEventListener('input', debounce(renderHeroSuggestions, 40));
heroInput?.addEventListener('focus', renderHeroSuggestions);
heroForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const q = heroInput?.value.trim() || '';
  if (!q) {
    openSearch();
    return;
  }
  if (heroMatches.length) {
    window.location.href = heroMatches[0].url;
  } else {
    openSearch(q);
  }
});

document.addEventListener('click', (event) => {
  if (heroResults && !event.target.closest('.hero-search')) {
    heroResults.hidden = true;
  }
});

/* ------------------------------------------------------------------ */
/* Keyboard shortcuts and Escape                                       */
/* ------------------------------------------------------------------ */
function isTypingTarget(target) {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(target.closest('input, textarea, select, [contenteditable="true"]'));
}

document.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    openSearch();
    return;
  }
  if (event.key === 'Escape') {
    if (modal && !modal.hidden) {
      closeSearch();
      return;
    }
    if (body.classList.contains('nav-open')) {
      setNav(false);
      return;
    }
    if (heroResults) heroResults.hidden = true;
    return;
  }
  if (event.key === '/' && !isTypingTarget(event.target)) {
    event.preventDefault();
    openSearch();
  }
});

/* ------------------------------------------------------------------ */
/* All-tools filter                                                    */
/* ------------------------------------------------------------------ */
const filterBar = $('[data-filter-bar]');
if (filterBar) {
  const chips = $$('[data-filter]', filterBar);
  const searchField = $('[data-tools-search]');
  const cards = $$('[data-tool-card]');
  const groups = $$('[data-tool-group]');
  const countEl = $('[data-filter-count]');
  const emptyEl = $('[data-no-results]');
  let activeFilter = 'all';

  const applyFilter = () => {
    const query = (searchField?.value || '').trim().toLowerCase();
    let visible = 0;
    cards.forEach((card) => {
      const matchesCategory = activeFilter === 'all' || card.dataset.category === activeFilter;
      const matchesQuery = !query || (card.dataset.search || '').includes(query);
      const show = matchesCategory && matchesQuery;
      card.hidden = !show;
      if (show) visible += 1;
    });
    groups.forEach((group) => {
      const hasVisible = [...group.querySelectorAll('[data-tool-card]')].some((card) => !card.hidden);
      group.hidden = !hasVisible;
    });
    if (countEl) countEl.textContent = `${visible} tool${visible === 1 ? '' : 's'}`;
    if (emptyEl) emptyEl.hidden = visible > 0;
  };

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      activeFilter = chip.dataset.filter || 'all';
      chips.forEach((other) => {
        const isActive = other === chip;
        other.classList.toggle('is-active', isActive);
        other.setAttribute('aria-pressed', String(isActive));
      });
      applyFilter();
    });
  });
  searchField?.addEventListener('input', debounce(applyFilter, 80));
  applyFilter();
}

/* ------------------------------------------------------------------ */
/* Card pointer glow (desktop only, cheap)                             */
/* ------------------------------------------------------------------ */
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  $$('.tool-card').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      card.style.setProperty('--my', `${event.clientY - rect.top}px`);
    });
  });
}

/* ------------------------------------------------------------------ */
/* Optional integrations (only activated by real, configured IDs)      */
/* ------------------------------------------------------------------ */
const config = window.TOOLVERSE_CONFIG || {};

if (config.ga4Id) {
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(config.ga4Id)}`;
  document.head.appendChild(script);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', config.ga4Id, { anonymize_ip: true });
}

/* AdSense is loaded as a static tag in the page head. */

/* Keep the modal scroll lock consistent if the viewport changes. */
window.addEventListener('resize', () => {
  if (window.innerWidth > 760 && modal && !modal.hidden) {
    searchInput?.focus();
  }
});
