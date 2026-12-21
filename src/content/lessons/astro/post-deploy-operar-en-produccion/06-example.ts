// src/pages/health.ts  -> una ruta bajo demanda que solo dice ok
export const prerender = false;
export const GET = () => new Response('ok', { status: 200 });
