// src/pages/api/contacto.ts  (solo bajo demanda)
import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ request }) => {
  const datos = await request.formData();
  const correo = datos.get('correo');
  return new Response(JSON.stringify({ recibido: correo }), {
    status: 201,
    headers: { 'Content-Type': 'application/json' },
  });
};
