export const prerender = false;
const KEY = import.meta.env.CLIMA_API_KEY;

export const GET: APIRoute = async ({ url }) => {
  const ciudad = url.searchParams.get('ciudad') ?? 'madrid';
  const arriba = await fetch(`https://api.clima.example/v1?q=${ciudad}&key=${KEY}`);

  if (!arriba.ok) {
    return Response.json({ error: 'servicio no disponible' }, { status: 502 });
  }
  const datos = await arriba.json();
  return Response.json(datos, {
    headers: { 'Cache-Control': 'public, max-age=600' },
  });
};
