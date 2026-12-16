import { readFile } from 'node:fs/promises';
import { defineConfig, loadEnv } from 'vite';
import { home, render, reviews } from './src/pages.js';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const site = new URL(env.SITE_URL || 'https://fork-scanner-site.vercel.app');
  if (!['https:', 'http:'].includes(site.protocol) || site.href !== `${site.origin}/`) {
    throw new Error('SITE_URL must be an HTTP(S) origin without a path.');
  }
  const preview = env.VERCEL_ENV === 'preview';
  const verification = env.GOOGLE_SITE_VERIFICATION;
  const pages = [home, ...reviews];
  const files = {
    '/robots.txt': ['text/plain', `User-agent: *\nAllow: /\n${preview ? '' : `Sitemap: ${site.origin}/sitemap.xml\n`}`],
    '/sitemap.xml': ['application/xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(({ path }) => `  <url><loc>${site.origin}${path}</loc></url>`).join('\n')}\n</urlset>\n`],
  };

  return {
    appType: 'mpa',
    plugins: [{
      name: 'static-catalog',
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          const path = req.url?.split('?')[0];
          if (path === '/index.html') {
            res.writeHead(308, { Location: '/' }).end();
            return;
          }
          const file = files[path];
          if (file) {
            res.writeHead(200, { 'Content-Type': `${file[0]}; charset=utf-8` }).end(file[1]);
            return;
          }
          const page = pages.find((item) => item.path === path);
          if (!page) return next();
          try {
            const template = await readFile(new URL('./index.html', import.meta.url), 'utf8');
            const html = await server.transformIndexHtml('/', render(template, page, site.origin, verification, true));
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(html);
          } catch (error) {
            next(error);
          }
        });
      },
      generateBundle: {
        order: 'post',
        handler(_options, bundle) {
          const index = bundle['index.html'];
          const template = String(index.source);
          index.source = render(template, home, site.origin, verification, preview);
          for (const page of reviews) {
            this.emitFile({ type: 'asset', fileName: `${page.path.slice(1)}.html`, source: render(template, page, site.origin, verification, preview) });
          }
          for (const [path, [, source]] of Object.entries(files)) {
            this.emitFile({ type: 'asset', fileName: path.slice(1), source });
          }
        },
      },
    }],
  };
});
