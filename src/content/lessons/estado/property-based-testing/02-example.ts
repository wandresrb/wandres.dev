import fc from 'fast-check'

const arbLinea = fc.record({
  id: fc.uuid(),
  precio: fc.integer({ min: 0, max: 100_000 }),
  cantidad: fc.integer({ min: 1, max: 99 }),
})

const arbEvento = fc.oneof(
  arbLinea.map((linea) => ({ tipo: 'ANADIR' as const, linea })),
  fc.uuid().map((id) => ({ tipo: 'QUITAR' as const, id })),
  fc.integer({ min: 0, max: 100 }).map((pct) => ({ tipo: 'DESCUENTO' as const, pct })),
)

test('el total nunca es negativo, haga lo que haga el usuario', () => {
  fc.assert(
    fc.property(fc.array(arbEvento, { maxLength: 40 }), (eventos) => {
      const final = eventos.reduce(reducer, estadoInicial)
      return total(final) >= 0
    }),
    { numRuns: 1_000 },
  )
})
