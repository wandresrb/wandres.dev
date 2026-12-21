response.headers.set('X-Frame-Options', 'DENY');
response.headers.set(
  'Content-Security-Policy',
  "frame-ancestors 'none'",
);
