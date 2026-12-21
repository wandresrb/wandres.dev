export const GET: APIRoute = async () => {
  const posts = await getCollection('blog');
  const datos = posts.map((post) => ({ id: post.id, title: post.data.title }));
  return new Response(JSON.stringify(datos), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
