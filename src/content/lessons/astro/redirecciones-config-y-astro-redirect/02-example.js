// astro.config.mjs
import { defineConfig } from 'astro/config';

export default defineConfig({
  redirects: {
    '/blog-viejo': '/blog',
    '/tienda/[id]': '/productos/[id]',
    '/panel': { status: 302, destination: '/login' },
  },
});
