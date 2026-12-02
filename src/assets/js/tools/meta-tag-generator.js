import { $, bindCopy, debounce, downloadTextFile, escapeHtml, toast } from '../ui.js';

const titleEl = $('[data-title]');
const descEl = $('[data-desc]');
const urlEl = $('[data-url]');
const siteEl = $('[data-site]');
const imageEl = $('[data-image]');
const twitterEl = $('[data-twitter]');
const typeEl = $('[data-type]');
const titleCount = $('[data-title-count]');
const descCount = $('[data-desc-count]');
const outputEl = $('[data-output]');
const previewSite = $('[data-preview-site]');
const previewTitle = $('[data-preview-title]');
const previewDesc = $('[data-preview-desc]');
const previewImage = $('[data-preview-image]');
const previewDomain = $('[data-preview-domain]');
const previewSocialTitle = $('[data-preview-social-title]');
const previewSocialDesc = $('[data-preview-social-desc]');
const copyBtn = $('[data-copy]');
const downloadBtn = $('[data-download]');
const clearBtn = $('[data-clear]');

function countLabel(el, value, min, max) {
  el.textContent = `${value.length} characters — aim for ${min}–${max}.`;
  el.style.color = value.length > max ? '#fbbf24' : '';
}

function hostnameOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

function normaliseTwitter(value) {
  const handle = value.trim();
  if (!handle) return '';
  return handle.startsWith('@') ? handle : `@${handle}`;
}

function cssUrl(url) {
  return `url("${url.replace(/["\\]/g, '').replaceAll(')', '%29')}")`;
}

function lines() {
  const title = titleEl.value.trim();
  const description = descEl.value.trim();
  const url = urlEl.value.trim();
  const site = siteEl.value.trim();
  const image = imageEl.value.trim();
  const twitter = normaliseTwitter(twitterEl.value);
  const type = typeEl.value;
  const out = [];

  if (title) {
    out.push(`<title>${escapeHtml(title)}</title>`);
    out.push(`<meta property="og:title" content="${escapeHtml(title)}">`);
    out.push(`<meta name="twitter:title" content="${escapeHtml(title)}">`);
  }
  if (description) {
    out.push(`<meta name="description" content="${escapeHtml(description)}">`);
    out.push(`<meta property="og:description" content="${escapeHtml(description)}">`);
    out.push(`<meta name="twitter:description" content="${escapeHtml(description)}">`);
  }
  if (url) {
    out.splice(1, 0, `<link rel="canonical" href="${escapeHtml(url)}">`);
    out.push(`<meta property="og:url" content="${escapeHtml(url)}">`);
  }
  out.push(`<meta property="og:type" content="${escapeHtml(type)}">`);
  if (site) out.push(`<meta property="og:site_name" content="${escapeHtml(site)}">`);
  if (image) {
    out.push(`<meta property="og:image" content="${escapeHtml(image)}">`);
    out.push(`<meta name="twitter:image" content="${escapeHtml(image)}">`);
  }
  out.push('<meta name="twitter:card" content="summary_large_image">');
  if (twitter) out.push(`<meta name="twitter:site" content="${escapeHtml(twitter)}">`);

  return out;
}

function renderPreviews() {
  const title = titleEl.value.trim();
  const description = descEl.value.trim();
  const url = urlEl.value.trim();
  const image = imageEl.value.trim();
  const type = typeEl.value;

  const host = hostnameOf(url);
  const siteName = siteEl.value.trim();
  previewSite.textContent = host || siteName || 'example.com';
  previewTitle.textContent = title || 'Your page title appears here';
  previewDesc.textContent = description || 'Your meta description appears here.';
  previewDomain.textContent = (host || siteName || 'example.com').toUpperCase();
  previewSocialTitle.textContent = title || 'Your page title';
  previewSocialDesc.textContent = description || 'Your description appears here.';

  if (host) {
    const path = (() => {
      try {
        return new URL(url).pathname.replace(/\/$/, '');
      } catch {
        return '';
      }
    })();
    previewSite.textContent = `${host}${path ? ` › ${path.split('/').filter(Boolean).join(' › ')}` : ''}`;
  }

  if (image) {
    previewImage.style.backgroundImage = cssUrl(image);
  } else {
    previewImage.style.backgroundImage = 'linear-gradient(135deg, #8b5cf6, #22d3ee)';
  }

  const output = lines();
  outputEl.value = output.join('\n');
}

const render = debounce(renderPreviews, 140);
[titleEl, descEl, urlEl, siteEl, imageEl, twitterEl].forEach((el) => el.addEventListener('input', render));
typeEl.addEventListener('change', renderPreviews);

titleEl.addEventListener('input', () => countLabel(titleCount, titleEl.value, 50, 60));
descEl.addEventListener('input', () => countLabel(descCount, descEl.value, 140, 160));

bindCopy(copyBtn, () => outputEl.value);
downloadBtn.addEventListener('click', () => {
  if (!outputEl.value) {
    toast('Fill in a title or description first.', 'warn');
    return;
  }
  downloadTextFile(outputEl.value, 'toolverse-meta-tags.html', 'text/html;charset=utf-8');
});
clearBtn.addEventListener('click', () => {
  [titleEl, descEl, urlEl, siteEl, imageEl, twitterEl].forEach((el) => {
    el.value = '';
  });
  typeEl.value = 'website';
  titleCount.textContent = '0 characters — aim for 50–60.';
  descCount.textContent = '0 characters — aim for 140–160.';
  renderPreviews();
  toast('Form cleared.', 'info', 1800);
});

countLabel(titleCount, '', 50, 60);
countLabel(descCount, '', 140, 160);
renderPreviews();
