// Lo minimo que convierte una cache persistida en algo defendible.
type CachePersistida = {
  version: string        // sube al cambiar la forma de los datos
  usuario: string        // la clave del almacen incluye a quien pertenece
  guardadoEn: number     // marca temporal para calcular la edad
  datos: unknown
}

const EDAD_MAXIMA = 1000 * 60 * 60 * 24   // un dia

function esUtilizable(c: CachePersistida, actual: string): boolean {
  if (c.version !== VERSION_ESQUEMA) return false
  if (c.usuario !== actual) return false
  return Date.now() - c.guardadoEn < EDAD_MAXIMA
}
