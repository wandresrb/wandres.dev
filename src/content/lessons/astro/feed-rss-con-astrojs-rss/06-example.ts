return rss({
  title: 'Mi blog',
  description: 'Notas sobre Astro y la web',
  site: context.site,
  items: posts.map((post) => ({
    title: post.data.title,
    pubDate: post.data.pubDate,
    description: post.data.description,
    link: `/blog/${post.id}/`,
    categories: post.data.tags,
    author: post.data.author,
  })),
  stylesheet: '/rss/estilos.xsl',
  customData: `<language>es-es</language>`,
});
