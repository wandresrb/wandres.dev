test('desmontar deja el grafo exactamente como estaba', () => {
  const base = contarSuscriptores(fuente)

  const parar = effect(() => derivado(fuente.get()))
  expect(contarSuscriptores(fuente)).toBe(base + 1)

  fuente.set(2)
  fuente.set(3) // que la reejecucion no acumule suscripciones

  parar()
  expect(contarSuscriptores(fuente)).toBe(base)
  expect(vi.getTimerCount()).toBe(0)
})
