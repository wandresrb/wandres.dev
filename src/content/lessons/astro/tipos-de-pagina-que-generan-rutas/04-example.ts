// src/pages/api/estado.ts  ->  /api/estado
import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  return new Response(
    JSON.stringify({ ok: true, site: site?.href }),
    { headers: { 'Content-Type': 'application/json' } }
  );
};
