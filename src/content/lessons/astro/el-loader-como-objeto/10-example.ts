load: async ({ store, parseData, renderMarkdown }) => {
  const posts = await traerPostsDelCms();
  for (const post of posts) {
    const data = await parseData({ id: post.slug, data: post.meta });
    const rendered = await renderMarkdown(post.cuerpo);
    store.set({ id: post.slug, data, body: post.cuerpo, rendered });
  }
}
