import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { site, buildDate } from '../src/config.mjs';
import { catalogTools, catalogCategories, searchEntries } from '../src/data/catalog.mjs';
import { about, contact, privacy, terms, disclaimer } from '../src/data/pages.mjs';
import { homePage } from '../src/templates/home.mjs';
import { toolPage } from '../src/templates/tool.mjs';
import { categoryPage, categoriesIndexPage } from '../src/templates/category.mjs';
import { allToolsPage } from '../src/templates/listing.mjs';
import { legalPage, contactPage } from '../src/templates/staticPage.mjs';
import { layout } from '../src/templates/layout.mjs';
import { icon } from '../src/icons.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');
const dist = path.join(root, 'dist');
const publicDir = path.join(root, 'public');

const warnings = [];

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function writePage(relPath, html) {
  const file = path.join(dist, relPath);
  ensureDir(path.dirname(file));
  fs.writeFileSync(file, html, 'utf8');
}

function escapeXml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function checkCopy(tool) {
  const appFile = path.join(src, 'apps', `${tool.slug}.html`);
  const scriptFile = path.join(src, 'assets', 'js', 'tools', `${tool.slug}.js`);
  if (!fs.existsSync(appFile)) throw new Error(`Missing tool markup: src/apps/${tool.slug}.html`);
  if (!fs.existsSync(scriptFile)) throw new Error(`Missing tool script: src/assets/js/tools/${tool.slug}.js`);
  return fs.readFileSync(appFile, 'utf8').trim();
}

function validateSeo() {
  const allPages = [
    { title: `ToolVerse — ${catalogTools.length} Free Online Tools for Everyday Work`, desc: site.description, key: 'home' },
    ...catalogTools.map((t) => ({ title: t.metaTitle, desc: t.metaDescription, key: t.slug })),
    ...catalogCategories.map((c) => ({ title: c.seoTitle, desc: c.description, key: c.slug })),
    { title: `All Tools — ${catalogTools.length} Free Online Utilities | ToolVerse`, desc: 'All tools', key: 'all-tools' },
  ];
  for (const page of allPages) {
    if (page.title.length > 68) warnings.push(`Title is ${page.title.length} chars (${page.key}): ${page.title}`);
    if (page.desc.length > 175) warnings.push(`Meta description is ${page.desc.length} chars (${page.key})`);
  }
  const titles = new Map();
  for (const page of allPages) {
    if (titles.has(page.title)) warnings.push(`Duplicate title: ${page.title}`);
    titles.set(page.title, page.key);
  }
  for (const tool of catalogTools) {
    if (tool.faqs.length < 5) warnings.push(`Fewer than 5 FAQs on ${tool.slug}`);
    if (tool.steps.length < 3) warnings.push(`Fewer than 3 steps on ${tool.slug}`);
  }
}

function verifyInternalLinks(htmlFiles) {
  const existsTarget = (href) => {
    const clean = href.split('#')[0].split('?')[0];
    if (!clean.startsWith('/')) return true;
    if (clean === '/') return fs.existsSync(path.join(dist, 'index.html'));
    const decoded = decodeURIComponent(clean);
    const candidates = [
      path.join(dist, `${decoded.replace(/^\//, '')}.html`),
      path.join(dist, decoded.replace(/^\//, ''), 'index.html'),
      path.join(dist, decoded.replace(/^\//, '')),
    ];
    return candidates.some((candidate) => fs.existsSync(candidate));
  };

  const broken = new Set();
  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, 'utf8');
    const matches = html.matchAll(/href="([^"]+)"/g);
    for (const match of matches) {
      const href = match[1];
      if (!href.startsWith('/') || href.startsWith('//')) continue;
      if (!existsTarget(href)) broken.add(`${path.relative(dist, file)} → ${href}`);
    }
  }
  if (broken.size) {
    throw new Error(`Broken internal links:\n${[...broken].join('\n')}`);
  }
}

function versionAssets(htmlFiles) {
  const hash = crypto.createHash('sha1');
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(js|css)$/.test(entry.name)) hash.update(fs.readFileSync(full));
    }
  };
  walk(path.join(dist, 'assets', 'js'));
  walk(path.join(dist, 'assets', 'css'));
  const version = hash.digest('hex').slice(0, 10);
  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, 'utf8');
    const next = html.replace(/(\/assets\/(?:js|css)\/[^"'?\s]+)(["'])/g, `$1?v=${version}$2`);
    if (next !== html) fs.writeFileSync(file, next, 'utf8');
  }
}

function notFoundPage() {
  const content = `<div class="container">
    <div class="error-page">
      <span class="error-code">404</span>
      <h1>This page slipped out of orbit</h1>
      <p>The link may be outdated, or the page may have moved. The tools are still here — start from the collection or search for what you need.</p>
      <div class="hero-ctas">
        <a class="btn btn-primary" href="/">Back home ${icon('arrow-right')}</a>
        <a class="btn btn-secondary" href="/tools">All tools</a>
        <button class="btn btn-secondary" type="button" data-search-open>${icon('search')} Search tools</button>
      </div>
    </div>
  </div>`;
  return layout({
    title: 'Page not found — ToolVerse',
    description: 'The page you requested could not be found on ToolVerse. Browse the free tools collection instead.',
    path: '/404',
    content,
    noindex: true,
  });
}

function build() {
  fs.rmSync(dist, { recursive: true, force: true });
  ensureDir(dist);
  ensureDir(path.join(dist, 'assets'));

  fs.cpSync(path.join(src, 'assets'), path.join(dist, 'assets'), { recursive: true });
  if (fs.existsSync(publicDir)) {
    fs.cpSync(publicDir, dist, { recursive: true });
  }

  validateSeo();

  const htmlFiles = [];

  // Homepage
  writePage('index.html', homePage());
  htmlFiles.push(path.join(dist, 'index.html'));

  // Tool pages
  for (const tool of catalogTools) {
    const appHtml = checkCopy(tool);
    const file = `tools/${tool.slug}.html`;
    writePage(file, toolPage(tool, appHtml));
    htmlFiles.push(path.join(dist, file));
  }

  // Category pages
  for (const category of catalogCategories) {
    const file = `categories/${category.slug}.html`;
    writePage(file, categoryPage(category));
    htmlFiles.push(path.join(dist, file));
  }
  writePage('categories.html', categoriesIndexPage());
  htmlFiles.push(path.join(dist, 'categories.html'));

  // All tools
  writePage('tools.html', allToolsPage());
  htmlFiles.push(path.join(dist, 'tools.html'));

  // Static pages
  for (const page of [about, privacy, terms, disclaimer]) {
    writePage(`${page.slug}.html`, legalPage(page));
    htmlFiles.push(path.join(dist, `${page.slug}.html`));
  }
  writePage('contact.html', contactPage(contact));
  htmlFiles.push(path.join(dist, 'contact.html'));

  // 404
  writePage('404.html', notFoundPage());

  // Runtime config
  const runtimeConfig = {
    siteUrl: site.url,
    ga4Id: site.ga4Id,
    adsenseClient: site.adsenseClient,
    adsenseSlot: site.adsenseSlot,
    contactEmail: site.contactEmail,
  };
  fs.writeFileSync(
    path.join(dist, 'assets', 'js', 'config.js'),
    `/* Generated from src/config.mjs at build time. */\nwindow.TOOLVERSE_CONFIG = ${JSON.stringify(
      runtimeConfig,
      null,
      2
    )};\n`,
    'utf8'
  );

  // Search index
  fs.writeFileSync(
    path.join(dist, 'assets', 'search-index.json'),
    JSON.stringify(
      searchEntries.map(({ type, title, description, category, url, icon, popular, keywords }) => ({
        type,
        title,
        description,
        category,
        url,
        icon,
        popular: Boolean(popular),
        keywords,
      })),
      null,
      0
    ),
    'utf8'
  );

  // robots.txt
  fs.writeFileSync(
    path.join(dist, 'robots.txt'),
    `# ToolVerse robots.txt\nUser-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`,
    'utf8'
  );

  // sitemap.xml
  const urls = [
    { loc: '/', changefreq: 'weekly', priority: '1.0' },
    { loc: '/tools', changefreq: 'weekly', priority: '0.9' },
    { loc: '/categories', changefreq: 'monthly', priority: '0.7' },
    ...catalogCategories.map((c) => ({
      loc: `/categories/${c.slug}`,
      changefreq: 'monthly',
      priority: c.toolCount ? '0.7' : '0.4',
    })),
    ...catalogTools.map((t) => ({ loc: `/tools/${t.slug}`, changefreq: 'monthly', priority: '0.8' })),
    ...['/about', '/contact', '/privacy', '/terms', '/disclaimer'].map((loc) => ({
      loc,
      changefreq: 'yearly',
      priority: '0.3',
    })),
  ];
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (item) => `  <url>
    <loc>${escapeXml(site.url + item.loc)}</loc>
    <lastmod>${buildDate}</lastmod>
    <changefreq>${item.changefreq}</changefreq>
    <priority>${item.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(dist, 'sitemap.xml'), sitemap, 'utf8');

  versionAssets(htmlFiles);
  verifyInternalLinks(htmlFiles);

  if (warnings.length) {
    console.log('\nBuild warnings:');
    for (const warning of warnings) console.log(`  • ${warning}`);
  }

  const total = htmlFiles.length + 2; // 404 + sitemap-ish pages
  console.log(`\nToolVerse built successfully.`);
  console.log(`  Pages: ${htmlFiles.length} HTML + 404`);
  console.log(`  Tools: ${catalogTools.length}`);
  console.log(`  Categories: ${catalogCategories.length}`);
  console.log(`  Output: ${path.relative(root, dist)}/`);
  if (site.url.includes('example')) {
    console.log('\n  Reminder: src/config.mjs still uses the placeholder domain. Set `site.url` before deploying.');
  }
}

build();
