/**
 * Build a Qoder Sites-compatible copy of dist/.
 *
 * Qoder Sites serves static files literally and does not resolve extensionless
 * URLs to .html files. This script copies dist/ and rewrites internal links,
 * canonicals, JSON-LD URLs, the sitemap, the search index and the few links in
 * site.js so the deployed copy works there. The local project keeps clean URLs.
 *
 * Usage: node scripts/build-qoder.mjs <output-directory>
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const targetArg = process.argv[2];

if (!targetArg) {
  console.error('Usage: node scripts/build-qoder.mjs <output-directory>');
  process.exit(1);
}

const target = path.resolve(root, targetArg);
if (target === dist || target.startsWith(dist + path.sep) || target === root) {
  console.error('Choose an output directory outside dist/ and the project root.');
  process.exit(1);
}

if (!fs.existsSync(path.join(dist, 'index.html'))) {
  console.error('dist/index.html not found. Run `npm run build` first.');
  process.exit(1);
}

fs.rmSync(target, { recursive: true, force: true });
fs.cpSync(dist, target, { recursive: true });

const staticPages = ['about', 'contact', 'privacy', 'terms', 'disclaimer', 'tools', 'categories', '404'];
const pagePattern = staticPages.join('|');

function rewrite(text) {
  // Absolute production URLs: https://host/tools/slug -> .../slug.html
  text = text.replace(
    new RegExp(`(https?:\\/\\/[^"'\\s<>]+?)(\\/(?:tools|categories)\\/[a-z0-9-]+|\\/(?:${pagePattern}))(?![\\w.\\/-])`, 'g'),
    (match, origin, route) => `${origin}${route}.html`
  );
  // Root-relative URLs inside quotes, template literals or parentheses.
  text = text.replace(
    new RegExp(`(["'\`(])\\/((?:tools|categories)\\/[a-z0-9-]+|${pagePattern})(?![\\w.\\/-])`, 'g'),
    (match, prefix, route) => `${prefix}/${route}.html`
  );
  return text;
}

const files = [];
(function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else files.push(full);
  }
})(target);

const editable = (file) => {
  const rel = path.relative(target, file).split(path.sep).join('/');
  if (rel.endsWith('.html') || rel === 'sitemap.xml') return true;
  if (rel === 'assets/search-index.json') return true;
  if (rel === 'assets/js/site.js') return true;
  return false;
};

let changed = 0;
for (const file of files) {
  if (!editable(file)) continue;
  const before = fs.readFileSync(file, 'utf8');
  const after = rewrite(before);
  if (after !== before) {
    fs.writeFileSync(file, after, 'utf8');
    changed += 1;
  }
}

const sitemap = fs.readFileSync(path.join(target, 'sitemap.xml'), 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
const cleanLeft = files.filter((file) => editable(file)).reduce((count, file) => {
  const text = fs.readFileSync(file, 'utf8');
  const matches = text.match(/["'\`(]\/(?:tools|categories)\/[a-z0-9-]+(?![.\w\/-])|["'\`(]\/(?:about|contact|privacy|terms|disclaimer|tools|categories)(?![.\w\/-])/g);
  return count + (matches ? matches.length : 0);
}, 0);

console.log(`Qoder output: ${target}`);
console.log(`Files copied: ${files.length}`);
console.log(`Files rewritten: ${changed}`);
console.log(`Sitemap URLs: ${urls.length}`);
console.log(`Clean-URL references left: ${cleanLeft}`);
