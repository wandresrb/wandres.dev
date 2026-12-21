import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ locals }) => {
  if (!locals.usuario) {
    return new Response(null, { status: 401 });
  }
  return Response.json({ nombre: locals.usuario.nombre });
};
