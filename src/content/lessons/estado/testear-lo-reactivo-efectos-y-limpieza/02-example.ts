test('el efecto corre una vez por cambio real, no por cada notificacion', () => {
  const diario: string[] = []
  const usuario = signal({ id: 1, nombre: 'Ada' })

  const parar = effect(() => {
    diario.push(`render:${usuario.get().id}`)
  })

  usuario.set({ id: 1, nombre: 'Ada Lovelace' }) // cambia nombre, no id
  usuario.set({ id: 2, nombre: 'Grace' })

  expect(diario).toEqual(['render:1', 'render:1', 'render:2'])
  parar()
})
