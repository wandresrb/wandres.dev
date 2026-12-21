transformIndexHtml(html, ctx) {
  return [
    {
      tag: 'script',
      attrs: { type: 'application/json', id: 'estado-inicial' },
      children: JSON.stringify({ version: '8' }),
      injectTo: 'head',
    },
    {
      tag: 'link',
      attrs: { rel: 'preconnect', href: 'https://cdn.ejemplo' },
      injectTo: 'head-prepend',
    },
  ]
}
