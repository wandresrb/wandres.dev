// src/pages/posts.csv.ts  ->  /posts.csv
export const GET: APIRoute = async () => {
  const posts = await getCollection('blog');
  const filas = posts.map((p) => `${p.id},${p.data.title}`).join('\n');
  return new Response(`id,title\n${filas}`, {
    headers: { 'Content-Type': 'text/csv; charset=utf-8' },
  });
};
