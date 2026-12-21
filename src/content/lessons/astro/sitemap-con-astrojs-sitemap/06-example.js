sitemap({
  changefreq: 'weekly',
  priority: 0.7,
  serialize(item) {
    if (item.url.endsWith('/blog/')) {
      item.changefreq = 'daily';
      item.priority = 1.0;
    }
    return item;
  },
}),
