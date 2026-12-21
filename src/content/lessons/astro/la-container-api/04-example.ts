const html = await container.renderToString(Tarjeta, {
  props: { titulo: 'Astro 7', destacada: true },
  slots: {
    default: '<p>Cuerpo de la tarjeta</p>',
    pie: 'Publicado hoy',
  },
});
expect(html).toContain('destacada');
expect(html).toContain('Publicado hoy');
