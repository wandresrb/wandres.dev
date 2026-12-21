const versiones = { 1: pedidoV1, 2: pedidoV2 } as const

function definicionDe(fila: { snapshot: unknown; modelo: 1 | 2 }) {
  return versiones[fila.modelo]
}
