const html = await container.renderToString(Chip, {
  props: { estado: 'activo' },
});
expect(html).toContain('chip--ok');
