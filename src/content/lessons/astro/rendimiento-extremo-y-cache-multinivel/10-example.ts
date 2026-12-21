// Un endpoint o una server island que se cachea unos segundos en el borde
return new Response(cuerpo, {
  headers: {
    'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=300',
  },
});
