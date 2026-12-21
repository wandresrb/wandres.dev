const panel = derivar(() => {
  if (!visible()) return null;
  return { filas: datos().map(formatear), total: total(), meta: metadatos() };
});
