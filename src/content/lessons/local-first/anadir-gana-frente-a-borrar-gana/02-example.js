// Prioridad al alta: la baja solo alcanza a las etiquetas observadas
function vivoAltaGana(elemento, altas, bajas) {
  return [...altas[elemento] ?? []].some((et) => !bajas.has(et));
}

// Prioridad a la baja: la marca domina a todo lo concurrente con ella
function vivoBajaGana(elemento, altas, marcas) {
  const marca = marcas[elemento];
  if (!marca) return (altas[elemento] ?? []).length > 0;
  return [...altas[elemento] ?? []].some((et) => sucedeDespues(et.vv, marca.vv));
}
