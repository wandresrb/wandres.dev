// Worker del borde: politica por tipo de recurso.
const POLITICAS = [
  [/\.[0-9a-f]{8,}\.\w+$/, 'public, max-age=31536000, immutable'],
  [/\.(js|css|woff2|avif|webp|png|jpg|svg)$/,
    'public, max-age=86400, stale-while-revalidate=604800, stale-if-error=604800'],
];

const POR_DEFECTO =
  'public, max-age=0, s-maxage=600, stale-while-revalidate=86400, stale-if-error=86400';

function politicaPara(ruta) {
  for (const [patron, valor] of POLITICAS) {
    if (patron.test(ruta)) return valor;
  }
  return POR_DEFECTO;
}
