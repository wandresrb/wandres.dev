// Frágil: afirma la forma interna del estado y el vocabulario de acciones.
it('mal', () => {
  const s = reducer(inicial, { type: 'carrito/anadir', payload: { id: 'p1' } })
  expect(s.lineas.porId.p1.cantidad).toBe(1)
  expect(s.lineas.ids).toEqual(['p1'])
})

// Robusto: entra por la accion publica, sale por el selector.
it('bien', () => {
  const s = reducer(inicial, anadido({ id: 'p1' }))
  expect(selectCantidad(s, 'p1')).toBe(1)
  expect(selectTotalLineas(s)).toBe(1)
})
