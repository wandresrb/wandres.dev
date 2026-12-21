// src/pages/api/posts.json.ts
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const GET: APIRoute = async () => {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  const datos = posts.map((post) => ({
    id: post.id,
    title: post.data.title,
    date: post.data.pubDate,
  }));
  return Response.json(datos);
};
