// src/pages/robots.txt.ts
import type { APIRoute } from 'astro';

const cuerpo = (site: string) => `
User-agent: *
Allow: /
Disallow: /admin/

Sitemap: ${new URL('sitemap-index.xml', site).href}
`.trim();

export const GET: APIRoute = ({ site }) => {
  return new Response(cuerpo(site!.href), {
    headers: { 'Content-Type': 'text/plain' },
  });
};
