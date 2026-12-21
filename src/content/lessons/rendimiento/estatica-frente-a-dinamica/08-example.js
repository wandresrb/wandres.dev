const CODIFICACIONES = [
  ['zstd', '.zst'],
  ['br',   '.br'],
  ['gzip', '.gz'],
];

async function servirEstatico(peticion, buscarFichero) {
  const acepta = peticion.headers.get('Accept-Encoding') ?? '';
  const ruta = new URL(peticion.url).pathname;

  for (const [codificacion, sufijo] of CODIFICACIONES) {
    if (!acepta.includes(codificacion)) continue;
    const variante = await buscarFichero(ruta + sufijo);
    if (!variante) continue;

    return new Response(variante.cuerpo, {
      headers: {
        'Content-Type': variante.tipo,
        'Content-Encoding': codificacion,
        'Vary': 'Accept-Encoding',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  }

  const original = await buscarFichero(ruta);
  if (!original) return new Response('No encontrado', { status: 404 });

  return new Response(original.cuerpo, {
    headers: {
      'Content-Type': original.tipo,
      'Vary': 'Accept-Encoding',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
