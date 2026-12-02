import { layout, breadcrumbs, breadcrumbSchema, toolCard, categoryCard, esc, abs } from './layout.mjs';
import { site } from '../config.mjs';
import { icon } from '../icons.mjs';
import { catalogCategories, catalogCategoriesBySlug } from '../data/catalog.mjs';

export function categoryPage(category) {
  const crumbs = [
    { label: 'Home', href: '/' },
    { label: 'Categories', href: '/categories' },
    { label: category.name, href: `/categories/${category.slug}` },
  ];

  const related = catalogCategories
    .filter((item) => item.slug !== category.slug)
    .slice(0, 4);

  const toolsBlock = category.toolCount
    ? `<section class="section" style="padding-top:0;padding-bottom:8px">
        <div class="tool-grid">
          ${category.tools.map((tool) => toolCard(tool.slug)).join('')}
        </div>
      </section>`
    : `<section class="section" style="padding-top:0;padding-bottom:8px">
        <div class="coming-soon-panel">
          <span class="icon-wrap">${icon(category.icon)}</span>
          <div>
            <h2>${esc(category.name)} are in development</h2>
            <p>We would rather show an honest “coming soon” than a button that pretends to work. Tools in this category will be added only when they are implemented, tested and genuinely useful. In the meantime, the rest of the collection is ready to use.</p>
            <div class="hero-ctas" style="justify-content:flex-start;margin-top:16px">
              <a class="btn btn-primary btn-sm" href="/tools">Browse all working tools ${icon('arrow-right')}</a>
              <a class="btn btn-secondary btn-sm" href="/categories">See all categories</a>
            </div>
          </div>
        </div>
      </section>`;

  const content = `<div class="container">
  ${breadcrumbs(crumbs)}
  <section class="category-hero">
    <span class="category-hero-icon" style="--accent:${category.accent}">${icon(category.icon)}</span>
    <div>
      <h1>${esc(category.name)}</h1>
      <p class="page-hero-lead">${esc(category.short)}</p>
      <div class="category-meta-row">
        <span class="badge${category.comingSoon ? '' : ' badge--popular'}">${
          category.toolCount ? `${category.toolCount} working ${category.toolCount === 1 ? 'tool' : 'tools'}` : 'In development'
        }</span>
        <span class="badge">Free</span>
        <span class="badge">Browser-based</span>
      </div>
    </div>
  </section>
  ${toolsBlock}

  <div class="tool-content" style="padding-top:14px">
    <section class="content-section">
      <div class="two-col">
        <div>
          <span class="eyebrow-line">Overview</span>
          <h2 class="content-title">About ${esc(category.name.toLowerCase())}</h2>
          <div class="prose"><p>${esc(category.intro)}</p></div>
        </div>
        <div>
          <span class="eyebrow-line">What to expect</span>
          <h2 class="content-title">Working principles</h2>
          <ul class="category-highlights">
            ${category.highlights
              .map((highlight) => `<li>${icon('check')}<span>${esc(highlight)}</span></li>`)
              .join('')}
          </ul>
        </div>
      </div>
    </section>

    <section class="content-section">
      <div class="section-head">
        <div>
          <span class="eyebrow-line">Keep browsing</span>
          <h2 class="content-title" style="margin-bottom:0">Related categories</h2>
        </div>
        <a class="section-link" href="/categories">All categories ${icon('arrow-right')}</a>
      </div>
      <div class="category-grid">
        ${related.map((item) => categoryCard(item)).join('')}
      </div>
    </section>
  </div>
</div>`;

  const jsonLd = [
    {
      '@type': 'CollectionPage',
      name: `${category.name} — ${site.name}`,
      url: abs(`/categories/${category.slug}`),
      description: category.description,
      isPartOf: { '@type': 'WebSite', name: site.name, url: abs('/') },
    },
    breadcrumbSchema(crumbs),
  ];

  if (category.toolCount) {
    jsonLd.push({
      '@type': 'ItemList',
      name: `${category.name} on ToolVerse`,
      numberOfItems: category.toolCount,
      itemListElement: category.tools.map((tool, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: tool.name,
        url: abs(`/tools/${tool.slug}`),
      })),
    });
  }

  return layout({
    title: category.seoTitle,
    description: category.description,
    path: `/categories/${category.slug}`,
    content,
    jsonLd,
    active: category.slug,
  });
}

export function categoriesIndexPage() {
  const crumbs = [
    { label: 'Home', href: '/' },
    { label: 'Categories', href: '/categories' },
  ];

  const content = `<div class="container">
    ${breadcrumbs(crumbs)}
    <section class="static-hero">
      <span class="eyebrow"><span class="dot"></span>${catalogCategories.reduce((sum, c) => sum + c.toolCount, 0)} working tools across 8 categories</span>
      <h1>Browse by category</h1>
      <p>Every category is a focused collection. Four are live today; the rest are marked honestly as in development.</p>
    </section>
    <section class="section" style="padding-top:8px">
      <div class="category-grid">
        ${catalogCategories.map((category) => categoryCard(category)).join('')}
      </div>
    </section>
    <section class="content-section" style="padding-top:0">
      <div class="two-col">
        <div>
          <h2 class="content-title">Why categories matter</h2>
          <div class="prose">
            <p>Tools are grouped by the job you are trying to finish, not by the technology behind them. If you need to combine documents, start in PDF Tools; if you are preparing an article, Text Tools has the counters, converters and generators.</p>
            <p>Categories that have no working tools are kept visible but marked “Coming soon”. That is deliberate: an empty category is more useful than a fake tool that wastes your time.</p>
          </div>
        </div>
        <div>
          <h2 class="content-title">Not sure where to start?</h2>
          <p class="content-lead">Open the full list and use the filter or search. Every tool page states exactly what it does and what it cannot do.</p>
          <a class="btn btn-primary" href="/tools">Open all tools ${icon('arrow-right')}</a>
        </div>
      </div>
    </section>
  </div>`;

  return layout({
    title: 'Tool Categories — PDF, Image, Text & Calculators | ToolVerse',
    description:
      'Browse ToolVerse by category: PDF tools, image tools, text tools, calculators, SEO, AI, social media and developer utilities.',
    path: '/categories',
    content,
    jsonLd: [
      {
        '@type': 'CollectionPage',
        name: 'Tool categories — ToolVerse',
        url: abs('/categories'),
        isPartOf: { '@type': 'WebSite', name: site.name, url: abs('/') },
      },
      breadcrumbSchema(crumbs),
    ],
    active: 'categories',
  });
}

export function categoryBySlug(slug) {
  return catalogCategoriesBySlug[slug];
}
