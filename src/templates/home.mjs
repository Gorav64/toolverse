import { layout, toolCard, categoryCard, esc, abs } from './layout.mjs';
import { site } from '../config.mjs';
import { icon } from '../icons.mjs';
import { popularTools, catalogTools, catalogCategories as categories, catalogBySlug } from '../data/catalog.mjs';

const trendingPicks = [
  ['pdf-compress', 'Trending'],
  ['png-to-jpg', 'Trending'],
  ['age-calculator', 'Trending'],
  ['gst-calculator', 'Trending'],
  ['pdf-split', ''],
  ['images-to-pdf', ''],
];

const features = [
  {
    icon: 'globe',
    title: '100% online',
    text: 'Open a tool in any modern browser. There is nothing to install and no plugin to keep updated.',
  },
  {
    icon: 'zap',
    title: 'Instant results',
    text: 'Processing happens on your device using JavaScript and the Canvas API, so there is no upload queue.',
  },
  {
    icon: 'shield',
    title: 'Private by design',
    text: 'PDF and image tools read files locally and never send them to a server. Text stays in the page.',
  },
  {
    icon: 'heart',
    title: 'Free to use',
    text: 'Every tool on ToolVerse is free, with no account, trial timer or watermark on your downloads.',
  },
  {
    icon: 'smartphone',
    title: 'Works on mobile',
    text: 'Layouts, upload areas and controls adapt to phones and tablets, not just desktop screens.',
  },
  {
    icon: 'layers',
    title: 'No clutter',
    text: 'One job per page, plain-language instructions and honest notes about what each tool cannot do.',
  },
];

function floatCard(position, iconName, title, sub) {
  return `<div class="float-card float-${position}" aria-hidden="true">
    <span class="float-icon">${icon(iconName)}</span>
    <span><strong>${title}</strong><small>${sub}</small></span>
  </div>`;
}

export function homePage() {
  const content = `
<section class="hero">
  <div class="container">
    ${floatCard('a', 'pdf-merge', 'Merge PDF', 'No upload')}
    ${floatCard('b', 'image-compress', 'Compress image', 'Live preview')}
    ${floatCard('c', 'word-count', 'Word count', 'As you type')}
    ${floatCard('d', 'emi', 'EMI', 'Instant maths')}
    <div class="hero-copy">
      <span class="eyebrow"><span class="dot"></span>${catalogTools.length} free tools · ${categories.length} categories · no sign-up</span>
      <h1>Everything You Need.<br><span class="grad-text">One Place.</span></h1>
      <p class="hero-sub">Free online tools to simplify your everyday work. Convert, calculate, edit and create — instantly.</p>
      <div class="hero-search">
        <form class="search-box" role="search" data-hero-search>
          ${icon('search')}
          <input type="search" placeholder="Search for a tool..." aria-label="Search for a tool" autocomplete="off" spellcheck="false" data-hero-search-input>
          <button type="submit" class="btn btn-primary">Search</button>
        </form>
        <div class="hero-search-suggestions" data-hero-search-results hidden></div>
        <p class="hero-search-hint">Try “merge PDF”, “compress image”, “BMI” or “word count”</p>
      </div>
      <div class="hero-ctas">
        <a class="btn btn-primary btn-lg" href="/tools">Explore all tools ${icon('arrow-right')}</a>
        <a class="btn btn-secondary btn-lg" href="#popular">Popular tools</a>
      </div>
      <div class="hero-trust">
        <span>${icon('shield')} Files stay on your device</span>
        <span>${icon('zap')} No upload queue</span>
        <span>${icon('lock')} No sign-up required</span>
      </div>
    </div>
  </div>
</section>

<section class="section section-tight" id="popular">
  <div class="container">
    <div class="section-head">
      <div>
        <span class="eyebrow-line">Popular tools</span>
        <h2>The tools people reach for most</h2>
        <p>A handpicked set covering the everyday jobs that come up again and again.</p>
      </div>
      <a class="section-link" href="/tools">View all tools ${icon('arrow-right')}</a>
    </div>
    <div class="tool-grid">
      ${popularTools.map((tool) => toolCard(tool.slug, { badge: 'Popular' })).join('')}
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head">
      <div>
        <span class="eyebrow-line">Categories</span>
        <h2>Find the right tool, fast</h2>
        <p>Eight focused categories, with every tool built to finish one job well.</p>
      </div>
      <a class="section-link" href="/categories">Browse categories ${icon('arrow-right')}</a>
    </div>
    <div class="category-grid">
      ${categories.map(categoryCard).join('')}
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head">
      <div>
        <span class="eyebrow-line">Trending</span>
        <h2>Trending tools</h2>
        <p>Editor picks for tasks people are looking for right now — no invented usage counts.</p>
      </div>
      <a class="section-link" href="/tools">Explore the collection ${icon('arrow-right')}</a>
    </div>
    <div class="tool-grid">
      ${trendingPicks
        .map(([slug, badge]) => toolCard(slug, { badge }))
        .join('')}
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head">
      <div>
        <span class="eyebrow-line">Why ToolVerse</span>
        <h2>Built to be quick, private and genuinely useful</h2>
        <p>No account walls and no “processing on our servers” surprises. Just focused tools that respect your files.</p>
      </div>
    </div>
    <div class="feature-grid">
      ${features
        .map(
          (feature) => `<article class="feature-card">
        <span class="feature-icon">${icon(feature.icon)}</span>
        <h3>${esc(feature.title)}</h3>
        <p>${esc(feature.text)}</p>
      </article>`
        )
        .join('')}
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="cta-band">
      <h2>Ready to get more done?</h2>
      <p>Open a tool, finish the task and download the result. No account, no install, no waiting in a queue.</p>
      <div class="hero-ctas">
        <a class="btn btn-primary btn-lg" href="/tools">Explore all ${catalogTools.length} tools ${icon('arrow-right')}</a>
        <a class="btn btn-secondary btn-lg" href="/categories">Browse categories</a>
      </div>
    </div>
  </div>
</section>`;

  const jsonLd = [
    {
      '@type': 'WebSite',
      name: site.name,
      url: abs('/'),
      description: site.description,
      inLanguage: 'en',
      publisher: { '@type': 'Organization', name: site.name, url: abs('/') },
    },
    {
      '@type': 'Organization',
      name: site.name,
      url: abs('/'),
      logo: { '@type': 'ImageObject', url: abs('/favicon.svg') },
      description: site.description,
    },
  ];

  return layout({
    title: `ToolVerse — ${catalogTools.length} Free Online Tools for Everyday Work`,
    description: site.description,
    path: '/',
    content,
    jsonLd,
    active: 'home',
  });
}
