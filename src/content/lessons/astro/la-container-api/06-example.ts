const html = await container.renderToString(Saludo, {
  params: { lang: 'es' },
  request: new Request('http://local/es/hola', {
    headers: { 'accept-language': 'es' },
  }),
});
expect(html).toContain('Hola');
