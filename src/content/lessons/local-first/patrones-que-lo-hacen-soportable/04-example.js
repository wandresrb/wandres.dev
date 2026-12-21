// Paginacion por clave: sin desplazamiento, sin recorrer lo ya visto.
function pagina(store, ultimaClave, n = 200) {
  const rango = ultimaClave === undefined
    ? null
    : IDBKeyRange.lowerBound(ultimaClave, true);
  return esperar(store.getAll(rango, n));
}
