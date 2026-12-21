load: async ({ store, meta, logger }) => {
  const cursor = meta.get('cursor');
  const res = await fetch(`${url}?desde=${cursor ?? ''}`);
  const { cambios, siguiente } = await res.json();

  for (const c of cambios) {
    if (c.borrado) store.delete(c.id);
    else store.set({ id: c.id, data: c.data });
  }
  meta.set('cursor', siguiente);
  logger.info(`Aplicados ${cambios.length} cambios`);
}
