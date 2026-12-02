import { tools, toolsBySlug } from './tools.mjs';
import { categories, categoriesBySlug } from './categories.mjs';

const missingCategory = tools.find((t) => !categoriesBySlug[t.category]);
if (missingCategory) {
  throw new Error(`Tool "${missingCategory.slug}" references unknown category "${missingCategory.category}".`);
}

const missingRelated = tools.flatMap((t) =>
  (t.related || []).filter((slug) => !toolsBySlug[slug]).map((slug) => `${t.slug} → ${slug}`)
);
if (missingRelated.length) {
  throw new Error(`Unknown related tool(s): ${missingRelated.join(', ')}`);
}

const duplicateSlugs = tools
  .map((t) => t.slug)
  .filter((slug, i, all) => all.indexOf(slug) !== i);
if (duplicateSlugs.length) {
  throw new Error(`Duplicate tool slugs: ${[...new Set(duplicateSlugs)].join(', ')}`);
}

export const catalogTools = tools.map((tool) => {
  const category = categoriesBySlug[tool.category];
  return {
    ...tool,
    categoryName: category.name,
    categorySlug: category.slug,
    url: `/tools/${tool.slug}`,
  };
});

export const catalogBySlug = Object.fromEntries(catalogTools.map((t) => [t.slug, t]));

export const catalogCategories = categories.map((category) => {
  const categoryTools = catalogTools.filter((t) => t.category === category.slug);
  return {
    ...category,
    tools: categoryTools,
    toolCount: categoryTools.length,
  };
});

export const catalogCategoriesBySlug = Object.fromEntries(
  catalogCategories.map((c) => [c.slug, c])
);

export const popularTools = catalogTools.filter((t) => t.popular);
export const trendingTools = catalogTools.filter((t) => t.trending || t.popular);

export const searchEntries = [
  ...catalogTools.map((t) => ({
    type: 'tool',
    title: t.name,
    description: t.card,
    category: t.categoryName,
    url: t.url,
    icon: t.icon,
    popular: Boolean(t.popular),
    keywords: [t.h1, t.categoryName, ...(t.keywords || [])].join(' '),
  })),
  ...catalogCategories.map((c) => ({
    type: 'category',
    title: c.name,
    description: c.short,
    category: `${c.toolCount} ${c.toolCount === 1 ? 'tool' : 'tools'}`,
    url: `/categories/${c.slug}`,
    icon: c.icon,
    keywords: c.slug.replaceAll('-', ' '),
  })),
];

export const toolsByCategory = Object.fromEntries(
  catalogCategories.map((c) => [c.slug, c.tools])
);
