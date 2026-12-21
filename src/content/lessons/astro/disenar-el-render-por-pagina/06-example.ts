// src/pages/api/buscar.ts  ->  dinamico de arriba abajo, nada que hornear
export const prerender = false;
export async function GET({ url }) {
  const q = url.searchParams.get('q') ?? '';
  return Response.json(await buscarEnIndice(q));
}
