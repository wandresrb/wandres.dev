import type { APIRoute } from 'astro';

export const GET: APIRoute = () => {
  const headers = new Headers();
  headers.set('Content-Type', 'application/json; charset=utf-8');
  headers.set('Cache-Control', 'public, max-age=3600, s-maxage=86400');
  headers.set('X-Generado-Por', 'nvim-dios');

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    statusText: 'OK',
    headers,
  });
};
