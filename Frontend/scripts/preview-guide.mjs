import { preview } from 'vite';
import fs from 'node:fs';
import guide from '../src/components/CybercrimeGuide/guide.json' with { type: 'json' };
const path = '/blogs/' + guide.slug;
const html = fs.readFileSync('dist' + path + '/index.html', 'utf8');
if (!html.includes('content="noindex, follow"')) throw Error('Run npm run build:guide first.');
const routes = new Set([...JSON.parse(fs.readFileSync('dist/routes.json', 'utf8')), path]);
const server = await preview({
  preview: {
    host: '127.0.0.1',
    port: 4377,
    strictPort: true,
    headers: { 'X-Robots-Tag': 'noindex, nofollow' },
  },
  plugins: [
    {
      name: 'preview-generated-folders',
      configurePreviewServer(server) {
        server.middlewares.use((req, res, next) => {
          const url = new URL(req.url, 'http://localhost');
          const route = url.pathname.replace(/\/$/, '');
          if (routes.has(route)) req.url = route + '/index.html' + url.search;
          next();
        });
      },
    },
  ],
});
server.printUrls();
console.log('Private draft http://127.0.0.1:4377' + path);
