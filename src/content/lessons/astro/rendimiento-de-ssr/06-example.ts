// El CDN sirve cacheado 60 s y revalida sin bloquear durante 10 min
context.response.headers.set(
  'Cache-Control',
  'public, s-maxage=60, stale-while-revalidate=600',
);
