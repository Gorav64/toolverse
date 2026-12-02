/**
 * Category definitions. Tool counts are attached in catalog.mjs so this file
 * stays free of circular imports.
 */
export const categories = [
  {
    slug: 'pdf-tools',
    name: 'PDF Tools',
    icon: 'folder-pdf',
    accent: '#8b5cf6',
    short: 'Merge, split, compress and convert PDF files without uploading them.',
    description:
      'Free browser-based PDF tools: merge, split, compress, convert PDF pages to images and images to PDF. No upload, no sign-up.',
    intro:
      'Work with PDF files directly in your browser. Merge documents, extract page ranges, rebuild oversized files and convert between PDF and images — all without sending your documents to a server.',
    highlights: [
      'Files are read and written on your device',
      'No watermark, no sign-up, no page limits imposed by a server',
      'Layout and download controls designed for desktop and mobile',
    ],
    seoTitle: 'Free PDF Tools Online — Merge, Split, Compress & Convert | ToolVerse',
  },
  {
    slug: 'image-tools',
    name: 'Image Tools',
    icon: 'folder-image',
    accent: '#4f7cff',
    short: 'Compress, resize, crop and convert images with live previews.',
    description:
      'Free online image tools: compress photos, resize dimensions, crop, and convert JPG, PNG and WebP in your browser.',
    intro:
      'Prepare images for websites, stores, documents and social posts. Every image tool uses the Canvas API on your device, so previews are immediate and originals are never uploaded.',
    highlights: [
      'Live before-and-after previews with file sizes',
      'Quality and dimension controls you can see the impact of',
      'Works with JPEG, PNG and WebP source images',
    ],
    seoTitle: 'Free Image Tools — Compress, Resize, Crop & Convert | ToolVerse',
  },
  {
    slug: 'text-tools',
    name: 'Text Tools',
    icon: 'folder-text',
    accent: '#22d3ee',
    short: 'Count, clean, reformat, compare and generate text in a click.',
    description:
      'Free online text tools: word counter, case converter, space remover, URL slug generator, Lorem Ipsum and a line-by-line text diff checker.',
    intro:
      'Small text jobs that come up every day: checking an article length, fixing capitalisation, cleaning pasted text, building a URL slug or generating placeholder copy. These tools run instantly as you type.',
    highlights: [
      'Real-time results with no submit button',
      'One-click copy and clear output',
      'Useful for writers, students, marketers and developers',
    ],
    seoTitle: 'Free Text Tools — Word Counter, Case & Diff | ToolVerse',
  },
  {
    slug: 'calculator-tools',
    name: 'Calculator Tools',
    icon: 'folder-calc',
    accent: '#a78bfa',
    short: 'Everyday calculators for age, percentages, BMI, loans, GST, tips and units.',
    description:
      'Free online calculators for age, percentages, BMI, loan EMI, GST, tips and unit conversions. Instant results with clear formulas and explanations.',
    intro:
      'Clear, fast calculators for everyday decisions. Each one shows the result, the formula behind it and a plain-language explanation, so you can check the numbers rather than trust a black box.',
    highlights: [
      'Formulas shown alongside every result',
      'Metric and imperial options where relevant',
      'General information, not financial or medical advice',
    ],
    seoTitle: 'Free Online Calculators — Age, BMI, EMI, GST & Tips | ToolVerse',
  },
  {
    slug: 'seo-tools',
    name: 'SEO Tools',
    icon: 'folder-seo',
    accent: '#22d3ee',
    short: 'Build metadata and check on-page text without another dashboard.',
    description:
      'Free SEO tools: generate title, description, Open Graph and Twitter tags with live previews, and check keyword density in your text. Browser-based and private.',
    intro:
      'Small, focused helpers for on-page SEO: write head tags that control search and social previews, and inspect pasted text for repetition that hurts readability. Both run in your browser with no account and no upload.',
    highlights: [
      'Live search and social previews before you publish',
      'Length counters based on common snippet limits',
      'Honest guidance — no ranking guarantees or magic scores',
    ],
    seoTitle: 'Free SEO Tools — Meta Tags & Keyword Density | ToolVerse',
  },
  {
    slug: 'ai-tools',
    name: 'AI Tools',
    icon: 'folder-ai',
    accent: '#8b5cf6',
    short: 'AI utilities that will be added once they can run usefully in-browser.',
    description:
      'AI writing and content utilities are planned for ToolVerse. This category is in development.',
    intro:
      'AI tools are easy to promise and hard to do well for free. Instead of shipping a fake demo, this category is marked as in development. When an AI utility is added, it will state clearly whether processing happens in your browser or through a disclosed API.',
    highlights: [
      'Honest labelling of where processing happens',
      'No fabricated “AI-powered” buttons',
      'Announced here when genuinely available',
    ],
    comingSoon: true,
    seoTitle: 'AI Tools — In Development | ToolVerse',
  },
  {
    slug: 'social-media-tools',
    name: 'Social Media Tools',
    icon: 'folder-social',
    accent: '#4f7cff',
    short: 'Utilities for captions, image sizes and link building.',
    description:
      'Social media utilities are planned for ToolVerse. This category is in development.',
    intro:
      'Social workflows need quick, reliable formatting: the right image size, clean links and text that fits a platform limit. This category will collect those helpers. It is marked as in development rather than filled with placeholder tools.',
    highlights: [
      'Planned around real platform constraints',
      'Browser-side processing wherever possible',
      'No fake previews or sample results',
    ],
    comingSoon: true,
    seoTitle: 'Social Media Tools — In Development | ToolVerse',
  },
  {
    slug: 'developer-tools',
    name: 'Developer Tools',
    icon: 'folder-code',
    accent: '#a78bfa',
    short: 'Formatters, generators and small utilities for everyday development.',
    description:
      'Free developer tools: format JSON, encode Base64, generate UUIDs and SHA hashes, convert colours and create QR codes — all in your browser.',
    intro:
      'Developer tools are judged on correctness, so this category only lists utilities that are tested and predictable. Current helpers cover JSON formatting, Base64, UUIDs, SHA hashes, colour conversion and QR codes — all running entirely in your browser.',
    highlights: [
      'Predictable, explainable output',
      'No source code or secrets sent to a server',
      'Listed only when implemented and tested',
    ],
    seoTitle: 'Developer Tools — JSON, Base64, UUID, Hash & QR | ToolVerse',
  },
];

export const categoriesBySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));
