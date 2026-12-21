// src/pages/api/webhook.ts
import type { APIRoute } from 'astro';

export const prerender = false;
const secret = import.meta.env.WEBHOOK_SECRET;

export const POST: APIRoute = async ({ request }) => {
  const firma = request.headers.get('x-signature') ?? '';
  const crudo = await request.text();            // cuerpo sin parsear

  if (!(await firmaValida(crudo, firma, secret))) {
    return new Response('firma invalida', { status: 401 });
  }

  const evento = JSON.parse(crudo);
  await encolarProceso(evento);                  // trabajo pesado, fuera del ciclo
  return new Response(null, { status: 200 });    // acuse de recibo inmediato
};

// la firma se recomputa con la Web Crypto API, estandar en todo runtime
async function firmaValida(cuerpo: string, firma: string, secret: string) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(cuerpo));
  const esperada = [...new Uint8Array(mac)]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return esperada === firma;
}
