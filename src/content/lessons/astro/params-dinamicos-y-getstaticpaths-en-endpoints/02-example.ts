// src/pages/api/[id].json.ts  ->  /api/:id.json
import type { APIRoute } from 'astro';

export const prerender = false;

export const GET: APIRoute = async ({ params }) => {
  const producto = await db.buscar(params.id);
  if (!producto) {
    return Response.json({ error: 'no encontrado' }, { status: 404 });
  }
  return Response.json(producto);
};
