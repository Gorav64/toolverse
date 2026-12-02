import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const port = Number(process.env.PORT || 4173);

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.ico': 'image/x-icon',
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, headers);
  res.end(body);
}

function resolveFile(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0]);
  let filePath = path.join(root, path.normalize(decoded).replace(/^([/\\])+/, ''));
  if (!filePath.startsWith(root)) return null;

  const candidates = [];
  if (decoded.endsWith('/')) candidates.push(path.join(filePath, 'index.html'));
  candidates.push(filePath, `${filePath}.html`, path.join(filePath, 'index.html'));

  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate;
  }
  return null;
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    send(res, 405, 'Method not allowed', { 'Content-Type': 'text/plain' });
    return;
  }

  let filePath = resolveFile(req.url || '/');
  let status = 200;
  if (!filePath) {
    filePath = path.join(root, '404.html');
    status = 404;
  }

  if (!fs.existsSync(filePath)) {
    send(res, 404, 'Not found', { 'Content-Type': 'text/plain' });
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const headers = {
    'Content-Type': types[ext] || 'application/octet-stream',
    'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=3600',
  };
  if (req.method === 'HEAD') {
    send(res, status, '', headers);
    return;
  }
  send(res, status, fs.readFileSync(filePath), headers);
});

server.listen(port, () => {
  console.log(`ToolVerse is running at http://localhost:${port}`);
  console.log('Clean URLs are supported, for example /tools/pdf-merge');
  console.log('Press Ctrl+C to stop.');
});
