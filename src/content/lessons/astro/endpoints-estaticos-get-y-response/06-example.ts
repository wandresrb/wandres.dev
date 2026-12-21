// src/pages/search-index.json.ts
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const GET: APIRoute = async () => {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  const indice = posts.map((p) => ({
    id: p.id,
    title: p.data.title,
    tags: p.data.tags ?? [],
  }));
  return Response.json(indice);
};
