// src/pages/api/notas.ts
import type { APIRoute } from 'astro';

export const prerender = false;

export const GET: APIRoute = async () => {
  const notas = await db.listar();
  return Response.json(notas);
};

export const POST: APIRoute = async ({ request }) => {
  const datos = await request.json();
  const nota = await db.crear(datos);
  return Response.json(nota, { status: 201 });
};

export const DELETE: APIRoute = async ({ url }) => {
  const id = url.searchParams.get('id');
  await db.borrar(id);
  return new Response(null, { status: 204 });
};
