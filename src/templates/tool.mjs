import { layout, breadcrumbs, breadcrumbSchema, toolCard, esc, abs } from './layout.mjs';
import { site } from '../config.mjs';
import { icon } from '../icons.mjs';
import { catalogBySlug } from '../data/catalog.mjs';

const workspaceHints = {
  'pdf-tools': 'The PDF is opened, processed and rebuilt inside this browser tab.',
  'image-tools': 'The image is decoded and re-encoded locally with the Canvas API.',
  'text-tools': 'Everything happens as you type. No submit request is made.',
  'calculator-tools': 'The result updates instantly and stays on this page.',
};

export function toolPage(tool, appHtml) {
  const crumbs = [
    { label: 'Home', href: '/' },
    { label: tool.categoryName, href: `/categories/${tool.categorySlug}` },
    { label: tool.name, href: `/tools/${tool.slug}` },
  ];

  const related = tool.related.map((slug) => catalogBySlug[slug]);

  const content = `<div class="container">
  ${breadcrumbs(crumbs)}
  <section class="tool-hero">
    <div>
      <ul class="meta-badges" style="margin-top:0">
        <li class="chip-type"><a href="/categories/${tool.categorySlug}">${esc(tool.categoryName)}</a></li>
        <li>${icon('check')} Free to use</li>
        <li>${icon('zap')} Browser-based</li>
      </ul>
      <h1>${esc(tool.h1)}</h1>
      <p class="tool-hero-lead">${esc(tool.tagline)}</p>
    </div>
    <div class="privacy-badge">${icon('shield')}<span>${esc(tool.privacyNote)}</span></div>
  </section>

  <section class="tool-workspace" aria-labelledby="workspace-title">
    <div class="workspace-head">
      <div>
        <h2 id="workspace-title">${esc(tool.workspaceTitle)}</h2>
        <p>${esc(workspaceHints[tool.category] || 'Everything runs in your browser.')}</p>
      </div>
    </div>
    ${appHtml}
  </section>

  <div class="tool-content">
    <section class="content-section">
      <div class="two-col">
        <div>
          <span class="eyebrow-line">Step by step</span>
          <h2 class="content-title">How to use ${esc(tool.name)}</h2>
          <div class="steps">
            ${tool.steps
              .map(
                (step, index) => `<div class="step">
              <span class="step-num">${index + 1}</span>
              <div><h3>${esc(step.title)}</h3><p>${esc(step.text)}</p></div>
            </div>`
              )
              .join('')}
          </div>
        </div>
        <div>
          <span class="eyebrow-line">Benefits</span>
          <h2 class="content-title">Why use this tool</h2>
          <div class="benefit-list">
            ${tool.benefits
              .map(
                (benefit) => `<div class="benefit-item">
              ${icon('check')}
              <div><h3>${esc(benefit.title)}</h3><p>${esc(benefit.text)}</p></div>
            </div>`
              )
              .join('')}
          </div>
        </div>
      </div>
    </section>

    <section class="content-section">
      <div class="two-col">
        <div>
          <span class="eyebrow-line">Overview</span>
          <h2 class="content-title">About ${esc(tool.name)}</h2>
          <div class="prose">
            ${tool.intro.map((paragraph) => `<p>${esc(paragraph)}</p>`).join('')}
          </div>
        </div>
        <div>
          <span class="eyebrow-line">Use cases</span>
          <h2 class="content-title">Common use cases</h2>
          <ul class="use-case-list">
            ${tool.useCases.map((useCase) => `<li>${icon('check')}<span>${esc(useCase)}</span></li>`).join('')}
          </ul>
        </div>
      </div>
    </section>

    <section class="content-section">
      <span class="eyebrow-line">Be informed</span>
      <h2 class="content-title">Limitations to know</h2>
      <p class="content-lead">A good tool should tell you where it stops. These are the constraints of this implementation, not hidden fine print.</p>
      <ul class="limit-list">
        ${tool.limitations.map((limitation) => `<li>${icon('alert')}<span>${esc(limitation)}</span></li>`).join('')}
      </ul>
    </section>

    <section class="content-section" id="faq">
      <span class="eyebrow-line">Questions</span>
      <h2 class="content-title">Frequently asked questions</h2>
      <p class="content-lead">Short answers to the questions that come up most often about this tool.</p>
      <div class="faq-list">
        ${tool.faqs
          .map(
            (faq) => `<details class="faq">
          <summary>${esc(faq.q)}</summary>
          <div class="faq-answer">${esc(faq.a)}</div>
        </details>`
          )
          .join('')}
      </div>
    </section>

    <section class="content-section">
      <div class="section-head">
        <div>
          <span class="eyebrow-line">Keep going</span>
          <h2 class="content-title" style="margin-bottom:0">Related tools</h2>
        </div>
        <a class="section-link" href="/tools">All tools ${icon('arrow-right')}</a>
      </div>
      <div class="related-grid">
        ${related.map((item) => toolCard(item.slug)).join('')}
      </div>
    </section>
  </div>
</div>`;

  const jsonLd = [
    {
      '@type': 'WebApplication',
      name: `${tool.name} — ${site.name}`,
      url: abs(`/tools/${tool.slug}`),
      description: tool.metaDescription,
      applicationCategory: 'UtilitiesApplication',
      applicationSubCategory: tool.categoryName,
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      featureList: tool.steps.map((step) => step.title),
      publisher: { '@type': 'Organization', name: site.name, url: abs('/') },
      isPartOf: { '@type': 'WebSite', name: site.name, url: abs('/') },
    },
    breadcrumbSchema(crumbs),
    {
      '@type': 'FAQPage',
      mainEntity: tool.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: { '@type': 'Answer', text: faq.a },
      })),
    },
  ];

  return layout({
    title: tool.metaTitle,
    description: tool.metaDescription,
    path: `/tools/${tool.slug}`,
    content,
    jsonLd,
    active: tool.categorySlug,
    ogType: 'website',
    extraHead: `<script type="module" src="/assets/js/tools/${tool.slug}.js"></script>`,
  });
}
