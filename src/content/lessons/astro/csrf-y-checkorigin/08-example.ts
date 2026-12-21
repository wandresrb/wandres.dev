// src/pages/api/borrar.ts
import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ request, locals }) => {
  // checkOrigin ya valido el Origin antes de llegar aqui;
  // aun asi, confirma que la sesion tiene permiso para esta accion.
  if (!locals.usuario) return new Response('No autorizado', { status: 401 });
  // ... la mutacion
  return new Response(null, { status: 204 });
};
