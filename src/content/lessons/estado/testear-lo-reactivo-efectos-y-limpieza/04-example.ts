test('el guardado diferido se dispara una sola vez tras la rafaga', async () => {
  vi.useFakeTimers()
  const guardar = vi.fn()
  const borrador = signal('')
  const parar = effect(() => guardarConRetardo(borrador.get(), guardar, 300))

  borrador.set('h')
  borrador.set('ho')
  borrador.set('hol')
  borrador.set('hola')

  await vi.advanceTimersByTimeAsync(299)
  expect(guardar).not.toHaveBeenCalled() // aun dentro de la ventana

  await vi.advanceTimersByTimeAsync(1)
  expect(guardar).toHaveBeenCalledTimes(1)
  expect(guardar).toHaveBeenCalledWith('hola')

  parar()
  vi.useRealTimers()
})
