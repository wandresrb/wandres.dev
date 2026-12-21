// src/pages/rss.xml.js
import rss from '@astrojs/rss';

export function GET(context) {
  return rss({
    title: 'Mi blog',
    description: 'Notas sobre Astro y la web',
    site: context.site,
    items: [],
  });
}
