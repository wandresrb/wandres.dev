// src/pages/api/[...ruta].ts
import type { APIRoute } from 'astro';

export const prerender = false;

export const GET: APIRoute = ({ params }) => {
  const segmentos = (params.ruta ?? '').split('/').filter(Boolean);
  return Response.json({ profundidad: segmentos.length, segmentos });
};
