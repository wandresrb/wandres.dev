// Mal: filtrar. Descarta la mayoria y estropea la reduccion.
const arbMalo = fc.tuple(fc.integer(), fc.integer()).filter(([a, b]) => a < b)

// Bien: construir. Todo lo generado es valido por construccion.
const arbBueno = fc
  .tuple(fc.integer({ min: 0, max: 1_000 }), fc.nat({ max: 1_000 }))
  .map(([inicio, ancho]) => [inicio, inicio + ancho + 1] as const)
