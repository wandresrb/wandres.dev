export const prerender = false;
const ventana = 60_000;      // 1 minuto
const limite = 30;           // peticiones por ventana
const cubos = new Map<string, { n: number; hasta: number }>();

export const POST: APIRoute = async ({ clientAddress }) => {
  const ahora = Date.now();
  const cubo = cubos.get(clientAddress);

  if (!cubo || ahora > cubo.hasta) {
    cubos.set(clientAddress, { n: 1, hasta: ahora + ventana });
  } else if (cubo.n >= limite) {
    const espera = Math.ceil((cubo.hasta - ahora) / 1000);
    return new Response('demasiadas peticiones', {
      status: 429,
      headers: { 'Retry-After': String(espera) },
    });
  } else {
    cubo.n += 1;
  }
  return Response.json({ ok: true });
};
