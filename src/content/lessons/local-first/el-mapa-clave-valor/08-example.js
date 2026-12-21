// Con resumen causal, la pertenencia se decide comparando contra un vector
function claveViva(mapa, clave) {
  const etiquetas = mapa.presencia[clave] ?? [];
  return etiquetas.some((et) => !cubierta(et, mapa.contextoBorrado[clave]));
}

// Una etiqueta esta cubierta si el borrado ya habia visto esa operacion
function cubierta(etiqueta, contexto) {
  if (!contexto) return false;
  return (contexto[etiqueta.replica] ?? 0) >= etiqueta.secuencia;
}
