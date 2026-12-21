const publicados = await getCollection('blog', ({ data }) => !data.draft);

const ordenados = publicados.sort(
  (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
);
