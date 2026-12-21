// El borrado recoge el contexto causal de todo el subarbol
function contextoObservado(nodo, acumulado = new Set()) {
  for (const etiqueta of nodo.etiquetas ?? []) acumulado.add(etiqueta);
  for (const hijo of Object.values(nodo.hijos ?? {})) contextoObservado(hijo, acumulado);
  return acumulado;
}

// Y solo eso queda marcado como eliminado
function borrarSubarbol(mapa, clave) {
  return { ...mapa, lapidas: new Set([...mapa.lapidas, ...contextoObservado(mapa.valores[clave])]) };
}
