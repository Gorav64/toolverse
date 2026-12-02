/**
 * ToolVerse site configuration.
 *
 * IMPORTANT: change `url` to your production domain before deploying.
 * The value is used for canonical URLs, Open Graph tags, structured data
 * and the XML sitemap.
 */
export const site = {
  name: 'ToolVerse',
  tagline: 'Free Tools. Smarter Work.',
  description:
    'Free online tools for PDF, images, text and everyday calculations. Fast, private and browser-based — no install, no sign-up.',
  url: 'https://toolverse-ddl.pages.dev',
  locale: 'en',
  themeColor: '#05070f',
  twitterHandle: '',
  ogImage: '/assets/img/og-toolverse.jpg',
  ogImageAlt: 'Abstract dark glass panels with violet and cyan light, representing the ToolVerse tool collection',
  logo: '/favicon.svg',

  // Optional integrations — leave empty to disable. They are only loaded when set.
  ga4Id: '',
  adsenseClient: 'ca-pub-3548775577080931',
  adsenseSlot: '',

  // Contact details shown on the contact page. Leave empty to hide a channel.
  contactEmail: 'firwall64@gmail.com',
  contactPhone: '+91 8168266761',
  contactNote:
    'ToolVerse is an independent project. Only the contact details published on the contact page are genuine.',

  // Optional. Only real profiles you own should be listed here.
  social: [],
};

export const buildDate = new Date().toISOString().slice(0, 10);
