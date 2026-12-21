// src/pages/perfil/[id].ts
import type { APIRoute } from 'astro';

export const GET: APIRoute = async ({ params }) => {
  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return new Response('Parametro invalido', { status: 400 });
  }
  // usa consultas parametrizadas: nunca interpoles el id crudo en SQL
  return new Response(/* ... */);
};
