/**
 * Submits every URL in dist/sitemap.xml to the IndexNow API so Bing and
 * other participating engines can recrawl the site without waiting.
 *
 * Usage: node scripts/indexnow.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { site } from '../src/config.mjs';

const KEY = '34e3c1a755a7869a8c84cab8289b03c0';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sitemapFile = path.join(root, 'dist', 'sitemap.xml');

if (!fs.existsSync(sitemapFile)) {
  throw new Error('dist/sitemap.xml not found. Run the build first.');
}

const host = new URL(site.url).host;
const sitemap = fs.readFileSync(sitemapFile, 'utf8');
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map((match) => match[1].trim())
  .filter((url) => url.startsWith(site.url));

if (!urlList.length) throw new Error('No URLs found in sitemap.');

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host,
    key: KEY,
    keyLocation: `${site.url}/${KEY}.txt`,
    urlList,
  }),
});

console.log(`IndexNow: submitted ${urlList.length} URLs for ${host}`);
console.log(`Status: ${response.status} ${response.statusText}`);
if (response.status !== 200 && response.status !== 202) {
  console.log(await response.text());
  process.exitCode = 1;
}
