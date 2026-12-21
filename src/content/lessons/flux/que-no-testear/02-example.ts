// Sobra: reescribe la definicion y no puede detectar ningun defecto tuyo.
it('mal', () => {
  expect(anadido({ id: 'p1' })).toEqual({ type: 'carrito/anadido', payload: { id: 'p1' } })
})

// Merece test: el prepare contiene una decision de dominio.
it('bien', () => {
  const accion = anadidoConFecha({ id: 'p1' })
  expect(accion.payload.creadoEn).toBeTypeOf('number')
  expect(accion.payload.id).toBe('p1')
})
