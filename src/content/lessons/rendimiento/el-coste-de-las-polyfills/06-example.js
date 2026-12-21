// El fuente que escribes
async function cargar(id) {
  const { datos, meta } = await pedir(`/api/${id}`);
  return { ...meta, total: datos.length };
}
