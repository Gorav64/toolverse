import { site } from '../config.mjs';
import { icon, iconSprite } from '../icons.mjs';
import { catalogCategories as categories, catalogBySlug as toolsBySlug } from '../data/catalog.mjs';

export function esc(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export const abs = (path) => `${site.url}${path === '/' ? '/' : path}`;

const navLinks = [
  { label: 'Home', href: '/', key: 'home' },
  { label: 'All Tools', href: '/tools', key: 'tools' },
  { label: 'PDF Tools', href: '/categories/pdf-tools', key: 'pdf-tools' },
  { label: 'Image Tools', href: '/categories/image-tools', key: 'image-tools' },
  { label: 'Text Tools', href: '/categories/text-tools', key: 'text-tools' },
  { label: 'Calculators', href: '/categories/calculator-tools', key: 'calculator-tools' },
  { label: 'AI Tools', href: '/categories/ai-tools', key: 'ai-tools' },
];

function brandMark() {
  return `<svg class="brand-mark" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
    <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="11" fill="url(#brandGrad)" stroke="rgba(255,255,255,.16)"/>
    <path d="M20 9.5v21M9.5 15.5 20 9.5l10.5 6M9.5 24.5 20 30.5l10.5-6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    <defs><linearGradient id="brandGrad" x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse"><stop stop-color="#8b5cf6"/><stop offset=".55" stop-color="#4f7cff"/><stop offset="1" stop-color="#22d3ee"/></linearGradient></defs>
  </svg>`;
}

export function toolCard(slug, { badge = '', compact = false } = {}) {
  const tool = toolsBySlug[slug];
  if (!tool) throw new Error(`Unknown tool in card: ${slug}`);
  const haystack = [tool.name, tool.card, tool.categoryName, tool.h1, ...(tool.keywords || [])]
    .join(' ')
    .toLowerCase();
  return `<a class="tool-card${compact ? ' tool-card--compact' : ''}" href="/tools/${tool.slug}" data-tool-card data-category="${
    tool.category
  }" data-search="${esc(haystack)}">
    <div class="tool-card-top">
      <span class="tool-icon" style="--accent:${tool.accent}">${icon(tool.icon)}</span>
      ${badge ? `<span class="badge badge--${badge.toLowerCase()}">${esc(badge)}</span>` : ''}
    </div>
    <h3>${esc(tool.name)}</h3>
    <p>${esc(tool.card)}</p>
    <div class="tool-card-foot">
      <span>${esc(tool.categoryName)}</span>
      <span class="tool-card-arrow" aria-hidden="true">${icon('arrow-right')}</span>
    </div>
  </a>`;
}

export function categoryCard(category) {
  const count = category.toolCount;
  return `<a class="category-card" href="/categories/${category.slug}" style="--accent:${category.accent}">
    <span class="category-icon">${icon(category.icon)}</span>
    <span class="category-info">
      <strong>${esc(category.name)}</strong>
      <span>${count > 0 ? `${count} ${count === 1 ? 'tool' : 'tools'}` : 'Coming soon'}</span>
    </span>
    <span class="category-arrow" aria-hidden="true">${icon('arrow-up-right')}</span>
  </a>`;
}

export function breadcrumbs(items) {
  const parts = items.map((item, i) => {
    const last = i === items.length - 1;
    if (last) return `<li aria-current="page">${esc(item.label)}</li>`;
    return `<li><a href="${item.href}">${esc(item.label)}</a></li>`;
  });
  return `<nav class="breadcrumbs" aria-label="Breadcrumb"><ol>${parts.join(
    '<li class="crumb-sep" aria-hidden="true">/</li>'
  )}</ol></nav>`;
}

export function breadcrumbSchema(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.label,
      item: abs(item.href),
    })),
  };
}

export function header(active = '') {
  const links = navLinks
    .map(
      (l) =>
        `<a href="${l.href}"${active === l.key ? ' class="is-active" aria-current="page"' : ''}>${l.label}</a>`
    )
    .join('');
  const mobileLinks = navLinks
    .map(
      (l) =>
        `<a class="mobile-nav-link${active === l.key ? ' is-active' : ''}" href="${l.href}">${l.label}${icon(
          'chevron-right'
        )}</a>`
    )
    .join('');

  return `<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header" data-header>
  <div class="container header-inner">
    <a class="brand" href="/" aria-label="ToolVerse home">
      ${brandMark()}
      <span class="brand-name">Tool<span>Verse</span></span>
    </a>
    <nav class="primary-nav" aria-label="Primary">${links}</nav>
    <div class="header-actions">
      <button type="button" class="search-trigger" data-search-open aria-label="Search tools">
        ${icon('search')}<span class="search-trigger-label">Search</span><kbd>Ctrl K</kbd>
      </button>
      <a class="btn btn-primary btn-sm header-cta" href="/tools">Explore tools</a>
      <button type="button" class="nav-toggle" data-nav-toggle aria-expanded="false" aria-controls="mobile-nav" aria-label="Open menu">
        ${icon('menu', 'icon nav-toggle-open')}${icon('close', 'icon nav-toggle-close')}
      </button>
    </div>
  </div>
</header>
<div class="mobile-nav" id="mobile-nav" hidden>
  <div class="mobile-nav-inner">
    <p class="mobile-nav-title">Navigate</p>
    ${mobileLinks}
    <div class="mobile-nav-sep"></div>
    <div class="mobile-nav-categories">
      <p class="mobile-nav-title">Categories</p>
      ${categories
        .map((c) => `<a href="/categories/${c.slug}">${esc(c.name)}${c.toolCount ? `<span>${c.toolCount}</span>` : '<span>Soon</span>'}</a>`)
        .join('')}
    </div>
  </div>
</div>
<div class="mobile-nav-backdrop" data-nav-close hidden></div>`;
}

export function footer() {
  const popular = ['pdf-merge', 'image-compressor', 'word-counter', 'emi-calculator', 'age-calculator'];
  const social = (site.social || [])
    .map((s) => `<a href="${esc(s.url)}" rel="noopener me" target="_blank">${esc(s.label)}</a>`)
    .join('');
  return `<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div class="footer-brand">
        <a class="brand" href="/" aria-label="ToolVerse home">${brandMark()}<span class="brand-name">Tool<span>Verse</span></span></a>
        <p>${esc(site.description)}</p>
        <p class="footer-note">${icon('shield')}<span>PDF and image tools process files in your browser. Nothing is uploaded.</span></p>
        ${social ? `<div class="footer-social">${social}</div>` : ''}
      </div>
      <nav class="footer-col" aria-label="Popular tools">
        <h2>Popular tools</h2>
        ${popular.map((s) => `<a href="/tools/${s}">${esc(toolsBySlug[s].name)}</a>`).join('')}
      </nav>
      <nav class="footer-col" aria-label="Categories">
        <h2>Categories</h2>
        ${categories.map((c) => `<a href="/categories/${c.slug}">${esc(c.name)}</a>`).join('')}
      </nav>
      <nav class="footer-col" aria-label="Company and legal">
        <h2>Company</h2>
        <a href="/about">About</a>
        <a href="/contact">Contact</a>
        <a href="/tools">All tools</a>
        <a href="/categories">Categories</a>
        <a href="/privacy">Privacy policy</a>
        <a href="/terms">Terms of use</a>
        <a href="/disclaimer">Disclaimer</a>
      </nav>
    </div>
    <div class="footer-bottom">
      <p>© <span data-year>${new Date().getFullYear()}</span> ${esc(site.name)}. ${esc(site.tagline)}</p>
      <p class="footer-made">Built for the open web. No account required.</p>
    </div>
  </div>
</footer>
<div class="toast-root" data-toast-root aria-live="polite" aria-atomic="false"></div>
<div class="search-modal" data-search-modal hidden>
  <div class="search-backdrop" data-search-close></div>
  <div class="search-panel" role="dialog" aria-modal="true" aria-labelledby="search-title">
    <h2 id="search-title" class="sr-only">Search ToolVerse</h2>
    <div class="search-panel-head">
      ${icon('search')}
      <input type="search" data-search-input placeholder="Search for a tool…" autocomplete="off" spellcheck="false" aria-label="Search for a tool">
      <kbd>Esc</kbd>
      <button type="button" class="search-close" data-search-close aria-label="Close search">${icon('close')}</button>
    </div>
    <div class="search-panel-body" data-search-results></div>
    <div class="search-panel-foot"><span><kbd>↑</kbd><kbd>↓</kbd> to navigate</span><span><kbd>Enter</kbd> to open</span><span><kbd>Ctrl</kbd><kbd>K</kbd> anywhere</span></div>
  </div>
</div>`;
}

export function layout({
  title,
  description,
  path,
  bodyClass = '',
  content,
  jsonLd = [],
  extraHead = '',
  active = '',
  ogType = 'website',
  noindex = false,
}) {
  const canonical = abs(path);
  const ogImage = abs(site.ogImage);
  const graph = jsonLd.length ? JSON.stringify({ '@context': 'https://schema.org', '@graph': jsonLd }) : '';

  return `<!doctype html>
<html lang="${site.locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}">
<meta name="theme-color" content="${site.themeColor}">
<meta name="google-site-verification" content="Wk7pQe4d8t3zYGY98Yp4n0s3c3D_HryILV7i89P2dIk">
<meta name="color-scheme" content="dark">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="686">
<meta property="og:image:alt" content="${esc(site.ogImageAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${ogImage}">
${site.twitterHandle ? `<meta name="twitter:site" content="${esc(site.twitterHandle)}">` : ''}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/favicon.svg">
<link rel="preload" href="/assets/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/sora-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/app.css">
${site.adsenseClient ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(site.adsenseClient)}" crossorigin="anonymous"></script>` : ''}
<script src="/assets/js/config.js"></script>
<script defer src="/assets/vendor/motion/motion.js"></script>
<script defer src="/assets/js/motion-enhance.js"></script>
<script type="module" src="/assets/js/site.js"></script>
${graph ? `<script type="application/ld+json">${graph}</script>` : ''}
${extraHead}
</head>
<body class="${bodyClass}">
${iconSprite()}
<div class="page-bg" aria-hidden="true">
  <div class="bg-grid"></div>
  <div class="orb orb-a"></div>
  <div class="orb orb-b"></div>
  <div class="orb orb-c"></div>
</div>
${header(active)}
<main id="main">
${content}
</main>
${footer()}
</body>
</html>`;
}

export function pageHero({ eyebrow, title, intro, meta = [] }) {
  return `<section class="page-hero container">
    ${eyebrow || ''}
    <h1>${title}</h1>
    <p class="page-hero-lead">${intro}</p>
    ${meta.length ? `<ul class="meta-badges">${meta.map((m) => `<li>${m}</li>`).join('')}</ul>` : ''}
  </section>`;
}
