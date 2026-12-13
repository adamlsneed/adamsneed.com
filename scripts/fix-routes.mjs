import fs from 'node:fs';
// All pages and images are prerendered. Route only API requests through the Worker.
// Never append /* to Astro's include list: Wrangler rejects overlapping splats.
const file = 'dist/_routes.json';
const generated = JSON.parse(fs.readFileSync(file, 'utf8'));
if (
  generated.version !== 1 ||
  !generated.include?.some((rule) => rule === '/*' || rule.startsWith('/api/'))
) {
  throw new Error('Missing Pages API routes; refusing to publish.');
}
for (const route of generated.include) {
  if (!['/*', '/_image', '/_server-islands/*'].includes(route) && !route.startsWith('/api/')) {
    throw new Error(`Review new dynamic route: ${route}`);
  }
}
const routes = { version: 1, include: ['/api/*'], exclude: [] };
fs.writeFileSync(file, JSON.stringify(routes, null, 2) + '\n');
console.log('Pages Worker:', routes.include);
