// src/pages/api/eco.ts
import type { APIRoute } from 'astro';

export const prerender = false; // este endpoint se ejecuta por peticion

export const GET: APIRoute = ({ url }) => {
  const nombre = url.searchParams.get('nombre') ?? 'mundo';
  return Response.json({ saludo: `hola ${nombre}` });
};
