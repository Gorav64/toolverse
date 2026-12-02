import { layout, breadcrumbs, breadcrumbSchema, esc, abs } from './layout.mjs';
import { site } from '../config.mjs';
import { icon } from '../icons.mjs';

const pageLinks = [
  { slug: 'about', label: 'About ToolVerse', href: '/about' },
  { slug: 'contact', label: 'Contact', href: '/contact' },
  { slug: 'privacy', label: 'Privacy policy', href: '/privacy' },
  { slug: 'terms', label: 'Terms of use', href: '/terms' },
  { slug: 'disclaimer', label: 'Disclaimer', href: '/disclaimer' },
];

function heroBlock(page, eyebrow) {
  return `<section class="static-hero">
    <span class="eyebrow"><span class="dot"></span>${eyebrow}</span>
    <h1>${esc(page.h1)}</h1>
    <p>${esc(page.lead)}</p>
    ${page.updated ? `<p class="legal-updated" style="margin-top:16px">Last updated: ${esc(page.updated)}</p>` : ''}
  </section>`;
}

function aside(currentSlug) {
  return `<aside class="legal-aside" aria-label="More information">
    <h2>Information</h2>
    ${pageLinks
      .filter((link) => link.slug !== currentSlug)
      .map((link) => `<a href="${link.href}">${esc(link.label)}</a>`)
      .join('')}
  </aside>`;
}

function pageJsonLd(page, crumbs, type = 'WebPage') {
  return [
    {
      '@type': type,
      name: page.title,
      url: abs(`/${page.slug}`),
      description: page.description,
      isPartOf: { '@type': 'WebSite', name: site.name, url: abs('/') },
      ...(page.updated ? { dateModified: page.updated } : {}),
    },
    breadcrumbSchema(crumbs),
  ];
}

export function legalPage(page) {
  const crumbs = [
    { label: 'Home', href: '/' },
    { label: page.h1, href: `/${page.slug}` },
  ];
  const content = `<div class="container">
    ${breadcrumbs(crumbs)}
    ${heroBlock(page, page.slug === 'about' ? 'About' : 'Legal')}
    <div class="legal-wrap">
      <article class="legal-content">
        ${page.body}
      </article>
      ${aside(page.slug)}
    </div>
  </div>`;

  return layout({
    title: page.title,
    description: page.description,
    path: `/${page.slug}`,
    content,
    jsonLd: pageJsonLd(page, crumbs),
    active: page.slug,
  });
}

export function contactPage(page) {
  const crumbs = [
    { label: 'Home', href: '/' },
    { label: 'Contact', href: '/contact' },
  ];

  const channels = [];
  if (site.contactEmail) {
    channels.push(`<div class="contact-email">
        ${icon('mail')}
        <div>
          <span>Email</span>
          <a href="mailto:${esc(site.contactEmail)}">${esc(site.contactEmail)}</a>
        </div>
      </div>`);
  }
  if (site.contactPhone) {
    const tel = site.contactPhone.replace(/[^\d+]/g, '');
    channels.push(`<div class="contact-email">
        ${icon('smartphone')}
        <div>
          <span>Phone</span>
          <a href="tel:${esc(tel)}">${esc(site.contactPhone)}</a>
        </div>
      </div>`);
  }
  const channel = channels.length
    ? channels.join('')
    : `<div class="notice notice-warn" style="margin-top:18px">
        ${icon('alert')}
        <span><strong>Contact details not configured.</strong> ${esc(site.contactNote)} No email address or phone number is invented here because it could mislead people.</span>
      </div>`;

  const content = `<div class="container">
    ${breadcrumbs(crumbs)}
    ${heroBlock(page, 'Contact')}
    ${page.body.replace('<div data-contact-channel></div>', channel)}
  </div>`;

  return layout({
    title: page.title,
    description: page.description,
    path: '/contact',
    content,
    jsonLd: pageJsonLd(page, crumbs, 'ContactPage'),
    active: 'contact',
  });
}
