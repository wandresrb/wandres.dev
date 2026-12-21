// 1. Invariante de dominio: ninguna secuencia alcanza un estado prohibido
fc.assert(fc.property(arbSecuencia, (evs) => {
  const s = evs.reduce(reducer, inicial)
  return s.seleccionados.every((id) => s.visibles.includes(id))
}))

// 2. Ida y vuelta: serializar el estado y recuperarlo no pierde informacion
fc.assert(fc.property(arbEstado, (s) => {
  expect(deserializar(serializar(s))).toEqual(s)
}))

// 3. Idempotencia: repetir un evento no acumula efecto
fc.assert(fc.property(arbEstado, arbEventoIdempotente, (s, e) => {
  expect(reducer(reducer(s, e), e)).toEqual(reducer(s, e))
}))

// 4. Conmutacion: dos eventos independientes dan lo mismo en cualquier orden
fc.assert(fc.property(arbEstado, arbEvA, arbEvB, (s, a, b) => {
  expect(reducer(reducer(s, a), b)).toEqual(reducer(reducer(s, b), a))
}))
