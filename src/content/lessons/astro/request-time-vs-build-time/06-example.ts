// Un endpoint bajo demanda cacheado en el edge
export const prerender = false;
export const GET = async () => {
  const datos = await consultarFuente();
  return new Response(JSON.stringify(datos), {
    headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' },
  });
};
