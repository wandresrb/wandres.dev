// src/pages/sitemap-extra.xml.ts
import type { APIRoute } from 'astro';

export const GET: APIRoute = async ({ site }) => {
  const ids = await cargarIdsDinamicos();
  const urls = ids.map((id) => {
    const loc = new URL('/p/' + id + '/', site).href;
    return '<url><loc>' + loc + '</loc></url>';
  });
  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.join('') +
    '</urlset>';
  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml' },
  });
};
