// Descenso comparativo: solo se abre lo que difiere
async function diferencias(idA, idB, ruta = []) {
  if (idA === idB) return [];                     // rama identica, se poda entera
  const [a, b] = await Promise.all([leer(idA), leer(idB)]);
  if (esHoja(a) || esHoja(b)) return [{ ruta, idA, idB }];
  const salida = [];
  for (const clave of union(a.enlaces, b.enlaces)) {
    salida.push(...await diferencias(a.enlaces[clave], b.enlaces[clave], [...ruta, clave]));
  }
  return salida;
}
