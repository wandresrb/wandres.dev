// src/pages/manifiesto.json.ts  -> horneado aunque el sitio sea 'server'
export const prerender = true;

export const GET = () =>
  Response.json({ nombre: 'Mi sitio', version: 7 });
