// Un enrutador de mecanismo es mas util que una eleccion fija
function elegirMecanismo({ bytesEstado, actores, historialIntacto, parFiable, latencia }) {
  if (bytesEstado < 256 * 1024) return "estado entero";
  if (actores < 64 && historialIntacto) return "resta de vectores";
  if (!parFiable) return "arbol de hashes";
  return latencia > 80 ? "filtro invertible con estimador" : "arbol de hashes";
}
