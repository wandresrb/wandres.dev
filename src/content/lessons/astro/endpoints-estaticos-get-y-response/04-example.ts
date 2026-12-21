// src/pages/api/version.json.ts  ->  /api/version.json
import type { APIRoute } from 'astro';
import { version } from '../../../package.json';

export const GET: APIRoute = () => {
  const cuerpo = {
    name: 'nvim-dios',
    version,
    builtAt: new Date().toISOString(),
  };
  return Response.json(cuerpo);
};
