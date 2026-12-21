const ORDEN = ['datos', 'direccion', 'pago', 'revision'] as const

export function progreso(snapshot: Snapshot) {
  const actual = ORDEN.findIndex((paso) => snapshot.matches(paso))
  return {
    indice: actual + 1,
    total: ORDEN.length,
    porcentaje: actual < 0 ? 100 : Math.round((actual / ORDEN.length) * 100),
    puedeVolver: snapshot.can({ type: 'ATRAS' }),
  }
}
