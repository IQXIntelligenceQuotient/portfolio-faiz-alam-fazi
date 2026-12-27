// Private staging output only. The production workflow continues to use npm run build.
process.env.CYBERCRIME_PREVIEW = '1';
const { build } = await import('vite');
await build();
await import('./prerender.mjs');
const { generate } = await import('./seo.mjs');
for (const file of ['sitemap', 'images', 'llms']) await generate(file);
await import('./verify-build.mjs');
