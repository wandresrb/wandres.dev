const base = 3600;
const dispersion = Math.floor(Math.random() * 600);   // hasta 10 minutos
cabeceras.set(
  'CDN-Cache-Control',
  'public, s-maxage=' + (base + dispersion) +
  ', stale-while-revalidate=86400, stale-if-error=604800'
);
