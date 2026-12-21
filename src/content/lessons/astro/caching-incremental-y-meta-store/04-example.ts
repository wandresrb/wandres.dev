for (const item of items) {
  const data = await parseData({ id: item.id, data: item });
  const digest = generateDigest(data);
  const cambio = store.set({ id: item.id, data, digest });
  if (cambio) logger.info(`Actualizada la entrada ${item.id}`);
}
