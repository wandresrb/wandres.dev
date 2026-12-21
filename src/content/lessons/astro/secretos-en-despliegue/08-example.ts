// src/pages/api/precio.ts  ->  el endpoint guarda el secreto
import { getSecret } from 'astro:env/server';

export const GET = async () => {
  const clave = getSecret('PRICING_KEY');
  const datos = await fetch('https://tercero.example/precio', {
    headers: { authorization: `Bearer ${clave}` },
  }).then((r) => r.json());
  return Response.json({ precio: datos.precio }); // solo el resultado, no la clave
};
