// La vista se recalcula descendiendo por el arbol y aplicando cada politica
function materializar(nodo) {
  if (nodo.clase === "hoja") return nodo.registro.valorVisible();
  if (nodo.clase === "lista") {
    return nodo.elementos.filter((e) => !e.eliminado).map((e) => materializar(e.hijo));
  }
  const salida = {};
  for (const [clave, hijo] of Object.entries(nodo.hijos)) {
    if (nodo.presencia[clave]?.size > 0) salida[clave] = materializar(hijo);
  }
  return salida;
}
