export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();
  const html = await response.text();
  const nuevo = html.replace('</body>', '<!-- servido al vuelo --></body>');
  return new Response(nuevo, {
    status: response.status,
    headers: response.headers,
  });
});
