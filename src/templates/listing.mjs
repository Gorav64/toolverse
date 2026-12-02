import { layout, breadcrumbs, breadcrumbSchema, toolCard, esc, abs } from './layout.mjs';
import { site } from '../config.mjs';
import { icon } from '../icons.mjs';
import { catalogCategories, catalogTools } from '../data/catalog.mjs';

export function allToolsPage() {
  const crumbs = [
    { label: 'Home', href: '/' },
    { label: 'All tools', href: '/tools' },
  ];
  const liveCategories = catalogCategories.filter((category) => category.toolCount > 0);
  const comingSoon = catalogCategories.filter((category) => category.toolCount === 0);

  const content = `<div class="container">
  ${breadcrumbs(crumbs)}
  <section class="static-hero">
    <span class="eyebrow"><span class="dot"></span>${catalogTools.length} tools · all free · no sign-up</span>
    <h1>All tools</h1>
    <p>The complete ToolVerse collection. Filter by category or search by name. Every tool runs in your browser and every limitation is documented on its page.</p>
  </section>

  <div class="tools-filter">
    <div class="filter-bar" data-filter-bar aria-label="Filter tools by category">
      <button type="button" class="filter-chip is-active" data-filter="all" aria-pressed="true">All</button>
      ${liveCategories
        .map(
          (category) =>
            `<button type="button" class="filter-chip" data-filter="${category.slug}" aria-pressed="false">${esc(
              category.name.replace(' Tools', '').replace(' Tools', '')
            )}<span class="filter-chip-count">${category.toolCount}</span></button>`
        )
        .join('')}
    </div>
    <div class="tools-filter-right">
      <span class="filter-count" data-filter-count>${catalogTools.length} tools</span>
      <label class="sr-only" for="tools-filter-input">Filter tools</label>
      <input id="tools-filter-input" class="input tools-search" type="search" placeholder="Filter by name…" autocomplete="off" data-tools-search>
    </div>
  </div>

  <div data-tools-groups>
    ${liveCategories
      .map(
        (category) => `<section class="tools-group" data-tool-group>
      <h2>${esc(category.name)} <span>${category.toolCount} ${
          category.toolCount === 1 ? 'tool' : 'tools'
        }</span></h2>
      <div class="tool-grid">
        ${category.tools.map((tool) => toolCard(tool.slug)).join('')}
      </div>
    </section>`
      )
      .join('')}
  </div>

  <div class="empty-state" data-no-results hidden style="margin-bottom:32px">
    ${icon('search')}
    <strong>No tools match that filter</strong>
    <p>Try a different category, a shorter search term, or clear the filter to see all ${catalogTools.length} tools.</p>
    <a class="btn btn-secondary btn-sm" href="/tools" style="margin-top:8px">Reset filters</a>
  </div>

  <div class="notice notice-info" style="margin-bottom:36px">
    ${icon('info')}
    <span><strong>In development:</strong> ${comingSoon
      .map((category) => `<a href="/categories/${category.slug}" style="color:#c4d3ff;text-decoration:underline">${esc(category.name)}</a>`)
      .join(', ')}. They will be listed here when working tools are ready — not before.</span>
  </div>
</div>`;

  const jsonLd = [
    {
      '@type': 'CollectionPage',
      name: 'All tools — ToolVerse',
      url: abs('/tools'),
      description:
        'The complete list of free online tools on ToolVerse for PDF, images, text and everyday calculations.',
      isPartOf: { '@type': 'WebSite', name: site.name, url: abs('/') },
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: catalogTools.length,
        itemListElement: catalogTools.map((tool, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: tool.name,
          url: abs(`/tools/${tool.slug}`),
        })),
      },
    },
    breadcrumbSchema(crumbs),
  ];

  return layout({
    title: `All Tools — ${catalogTools.length} Free Online Utilities | ToolVerse`,
    description: `Browse all ${catalogTools.length} free ToolVerse tools for PDF merging, image compression and conversion, text cleaning, word counting, calculators, JSON formatting and password generation.`,
    path: '/tools',
    content,
    jsonLd,
    active: 'tools',
  });
}
