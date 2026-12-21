// Modelo: obviamente correcto, deliberadamente lento.
type Modelo = { lineas: { id: string; precio: number; cant: number }[] }

const totalModelo = (m: Modelo) =>
  m.lineas.reduce((s, l) => s + l.precio * l.cant, 0)

// Sistema real: mantiene un total incremental por rendimiento.
// Justo el tipo de optimizacion que se desincroniza con el tiempo.
type Real = { lineas: Map<string, Linea>; totalCache: number }
