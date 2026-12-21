// mi-integracion/endpoints/salud.ts  (dentro del paquete)
import type { APIRoute } from 'astro';

export const GET: APIRoute = () =>
  Response.json({ estado: 'ok', hora: Date.now() });
