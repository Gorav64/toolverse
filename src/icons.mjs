/**
 * Inline SVG icon library. Every icon is a 24×24 stroke symbol that inherits
 * currentColor. `icon()` returns a <use> reference into the page's sprite.
 */
export const icons = {
  'pdf-merge': `<path d="M8.5 3.5h6l4 4v11a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z"/><path d="M14.5 3.5v4h4"/><path d="M6 8H4.5A1.5 1.5 0 0 0 3 9.5v9A1.5 1.5 0 0 0 4.5 20H12"/><path d="M9 12.5h6M12 9.5l3 3-3 3"/>`,
  'pdf-split': `<path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6"/><path d="M13 3l5 5v4"/><path d="M13 3v5h5"/><circle cx="10" cy="14" r="1.5"/><path d="M14.5 15.5 21 21M14.5 20.5 21 15"/>`,
  'pdf-compress': `<path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10l-7-7Z"/><path d="M13 3v7h7"/><path d="M9 13.5v4m0 0-2-2m2 2 2-2"/><path d="M15 13.5v4m0 0-2-2m2 2 2-2"/>`,
  'pdf-edit': `<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/><path d="M14 3v6h6"/><path d="m13.5 20.5 7-7-1.5-1.5-7 7v1.5h1.5Z"/>`,
  'shape-square': `<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8.5 10h7M8.5 13h7M8.5 16h4"/>`,
  'pdf-to-image': `<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Z"/><path d="M14 3v6h6"/><circle cx="8.5" cy="12" r="1.2"/><path d="M6 18l3-3.5 2.2 2.4 1.4-1.6L18 18"/>`,
  'image-to-pdf': `<rect x="3" y="6" width="12" height="12" rx="2"/><path d="M5 15l2.5-3 2 2 1.3-1.5L13 15"/><circle cx="7" cy="9.5" r="1"/><path d="M18 3h2a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-3"/><path d="M16 10.5h5M19 8v5"/>`,
  'image-compress': `<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8.5" r="1.4"/><path d="M4 17l4.5-5 3.2 3.4 2-2.2 6.3 6.3"/><path d="M17 3v3h3"/>`,
  'image-resize': `<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 16V9h7"/><path d="M8 16l7-7"/><path d="M15 9h-4m4 0v4"/>`,
  'jpg-to-png': `<rect x="7" y="7" width="14" height="14" rx="2.5"/><path d="M3 13V5a2 2 0 0 1 2-2h6"/><path d="M9 17l2.5-3 2 2 1.5-1.7L19 17"/>`,
  'png-to-jpg': `<rect x="3" y="3" width="14" height="14" rx="2.5"/><path d="M21 11v8a2 2 0 0 1-2 2h-8"/><path d="M5 13l2.5-3 2 2 1.5-1.7L15 13"/>`,
  'image-crop': `<path d="M6 2v16a2 2 0 0 0 2 2h14"/><path d="M2 6h14a2 2 0 0 1 2 2v14"/><path d="M9 9h6v6H9z"/>`,
  'word-count': `<path d="M4 6h16M4 10.5h16M4 15h9M4 19.5h6"/><circle cx="18" cy="17" r="3.2"/><path d="M16.8 17h2.4M18 15.8v2.4"/>`,
  'case-convert': `<path d="M3.5 18 7 7l3.5 11M4.8 14.2h4.4"/><path d="M13 18V10h3.4a2.8 2.8 0 0 1 0 5.6H13m0 0h4a2.5 2.5 0 0 1 0 5H13"/>`,
  'remove-spaces': `<path d="M3 6h18"/><path d="M3 18h18"/><path d="M7 12h4M14 12h3"/><path d="M15 9l3 3-3 3"/><path d="M9 9l-3 3 3 3"/>`,
  'text-slug': `<path d="M10 13a4.5 4.5 0 0 0 6.4.4l2.6-2.6a4.5 4.5 0 0 0-6.4-6.4l-1.5 1.5"/><path d="M14 11a4.5 4.5 0 0 0-6.4-.4L5 13.2a4.5 4.5 0 0 0 6.4 6.4l1.5-1.5"/><path d="M4 20 20 4" opacity=".45"/>`,
  'lorem-ipsum': `<path d="M5 7h14M5 11h14M5 15h9M5 19h6"/><path d="M19 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8Z"/>`,
  'age-calculator': `<path d="M4 20h16v-8H4v8Z"/><path d="M3 12h18"/><path d="M7 12V9.5a1.5 1.5 0 0 1 3 0V12M14 12V9.5a1.5 1.5 0 0 1 3 0V12"/><path d="M12 8V5.5"/><circle cx="12" cy="4" r="1.3"/>`,
  percentage: `<path d="M19 5 5 19"/><circle cx="7.5" cy="7.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/>`,
  bmi: `<path d="M12 3v3"/><circle cx="12" cy="8.5" r="2.5"/><path d="M5 21 8.5 11h7L19 21"/><path d="M5 17h14"/>`,
  emi: `<path d="M3 10 12 3l9 7"/><path d="M5 10v10h14V10"/><path d="M9 20v-5h6v5"/><path d="M9 8.5h6"/>`,
  gst: `<path d="M5 3h14v18l-2.3-1.5L14.3 21 12 19.5 9.7 21l-2.4-1.5L5 21V3Z"/><path d="M9 8.5h.01M15 8.5h.01M9 15.5l6-7"/><circle cx="9.2" cy="8.8" r="1.6"/><circle cx="14.8" cy="15.2" r="1.6"/>`,

  'folder-pdf': `<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/><path d="M9 12h6M12 9.5V15"/>`,
  'folder-image': `<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/><circle cx="9" cy="11" r="1.2"/><path d="M6 17l3-3 2 2 1.5-1.5L17 17"/>`,
  'folder-text': `<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/><path d="M8 12h8M8 15h5"/>`,
  'folder-calc': `<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 7h8"/><path d="M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h.01M12 19h.01M16 19h.01"/>`,
  'folder-seo': `<path d="M3 17l5-5 4 4 7-8"/><path d="M14 8h5v5"/>`,
  'folder-ai': `<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z"/>`,
  'folder-social': `<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8 15.8 6.4M8.2 13.2l7.6 4.4"/>`,
  'folder-code': `<path d="M8 7 3 12l5 5M16 7l5 5-5 5"/><path d="M14 4l-4 16"/>`,

  search: `<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5 21 21"/>`,
  menu: `<path d="M4 7h16M4 12h16M4 17h16"/>`,
  close: `<path d="M6 6l12 12M18 6 6 18"/>`,
  'arrow-right': `<path d="M4 12h16M14 6l6 6-6 6"/>`,
  'arrow-left': `<path d="M20 12H4M10 6l-6 6 6 6"/>`,
  'arrow-up-right': `<path d="M7 17 17 7M9 7h8v8"/>`,
  check: `<path d="M4 12.5 9 17.5 20 6.5"/>`,
  'chevron-right': `<path d="M9 5l7 7-7 7"/>`,
  'chevron-down': `<path d="M6 9l6 6 6-6"/>`,
  'chevron-up': `<path d="M6 15l6-6 6 6"/>`,
  upload: `<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>`,
  download: `<path d="M12 4v12M7 11l5 5 5-5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>`,
  trash: `<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/><path d="M10 11v5M14 11v5"/>`,
  grip: `<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>`,
  plus: `<path d="M12 5v14M5 12h14"/>`,
  shield: `<path d="M12 3 5 6v5.5c0 4.3 2.9 7.7 7 9.5 4.1-1.8 7-5.2 7-9.5V6l-7-3Z"/><path d="M9 12l2 2 4-4"/>`,
  zap: `<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z"/>`,
  globe: `<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.4 3.8 5.6 3.8 9S14.5 18.6 12 21c-2.5-2.4-3.8-5.6-3.8-9S9.5 5.4 12 3Z"/>`,
  smartphone: `<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>`,
  lock: `<rect x="4.5" y="10" width="15" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><path d="M12 14v3"/>`,
  heart: `<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.2 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10Z"/>`,
  clock: `<circle cx="12" cy="12" r="9"/><path d="M12 7v5.5l3.5 2"/>`,
  info: `<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.5h.01"/>`,
  alert: `<path d="M12 3.5 2.8 19.5a1 1 0 0 0 .9 1.5h16.6a1 1 0 0 0 .9-1.5L12 3.5Z"/><path d="M12 9v4.5M12 17h.01"/>`,
  refresh: `<path d="M20 11a8 8 0 0 0-14.9-3M4 5v4h4"/><path d="M4 13a8 8 0 0 0 14.9 3M20 19v-4h-4"/>`,
  copy: `<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>`,
  star: `<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z"/>`,
  layers: `<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/><path d="m3 17 9 5 9-5"/>`,
  'mouse-pointer': `<path d="m4 3 7.5 17 2.4-7.1L21 10.5 4 3Z"/><path d="m14 14 5.5 5.5"/>`,
  wand: `<path d="M15 4V2M15 10V8M11 6H9M21 6h-2M18.5 2.5 17 4M18.5 9.5 17 8"/><path d="M3 21l9-9"/><path d="m12 5 .8 2.2L15 8l-2.2.8L12 11l-.8-2.2L9 8l2.2-.8L12 5Z"/>`,
  'file-text': `<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>`,
  image: `<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m4 18 5-5 3.2 3.2 2.3-2.3L20 19"/>`,
  mail: `<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>`,
  type: `<path d="M5 6V4h14v2M12 4v16M8.5 20h7"/>`,
  calculator: `<rect x="4" y="2.5" width="16" height="19" rx="2.5"/><path d="M7.5 7h9"/><path d="M8 11.5h.01M12 11.5h.01M16 11.5h.01M8 15h.01M12 15h.01M16 15h.01M8 18.5h.01M12 18.5h.01M16 18.5h.01"/>`,
  sparkles: `<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/><path d="M5 3l.6 1.4L7 5l-1.4.6L5 7l-.6-1.4L3 5l1.4-.6L5 3Z"/>`,
  'trending-up': `<path d="M3 17l5.5-5.5 4 4L21 7"/><path d="M15 7h6v6"/>`,
  share: `<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8 15.8 6.4M8.2 13.2l7.6 4.4"/>`,
  code: `<path d="M8 7 3 12l5 5M16 7l5 5-5 5"/><path d="M14 4l-4 16"/>`,
};

export function icon(name, cls = 'icon') {
  return `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="#i-${name}"></use></svg>`;
}

export function iconSprite() {
  const symbols = Object.entries(icons)
    .map(
      ([name, body]) =>
        `<symbol id="i-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${body}</symbol>`
    )
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" class="svg-sprite" aria-hidden="true" focusable="false">${symbols}</svg>`;
}
