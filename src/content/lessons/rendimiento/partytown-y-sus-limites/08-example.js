// Ruta /~partytown/proxy en tu servidor.
const PERMITIDOS = new Set([
  'https://www.googletagmanager.com',
  'https://connect.facebook.net',
]);

export async function GET({ url }) {
  const destino = url.searchParams.get('url');
  if (!destino) return new Response('Falta url', { status: 400 });

  const objetivo = new URL(destino);
  // Lista blanca obligatoria: sin esto has construido un proxy abierto.
  if (!PERMITIDOS.has(objetivo.origin)) {
    return new Response('Origen no permitido', { status: 403 });
  }

  const respuesta = await fetch(objetivo, { headers: { accept: '*/*' } });
  return new Response(respuesta.body, {
    status: respuesta.status,
    headers: {
      'content-type':
        respuesta.headers.get('content-type') || 'text/javascript',
      'cache-control': 'public, max-age=600',
    },
  });
}
