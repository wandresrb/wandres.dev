// En SSR: fijar la cabecera desde un endpoint o middleware
context.response.headers.set(
  'Cache-Control',
  'public, max-age=31536000, immutable',
);
