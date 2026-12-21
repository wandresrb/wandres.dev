// Coste de arranque: se ejecuta al importar, aunque nadie use la tabla
const TABLA = construirTablaDeConversiones(); // 4.000 entradas

export function convertir(v, de, a) {
  return v * TABLA[`${de}:${a}`];
}
