function diferida<T>() {
  let resolver!: (valor: T) => void
  let rechazar!: (error: unknown) => void
  const promesa = new Promise<T>((res, rej) => { resolver = res; rechazar = rej })
  return { promesa, resolver, rechazar }
}

test('la carga expone el estado intermedio y luego el resultado', async () => {
  const d = diferida<Usuario>()
  const actor = createActor(
    perfil.provide({ actors: { cargarUsuario: fromPromise(() => d.promesa) } }),
  ).start()

  actor.send({ type: 'CARGAR', id: '7' })
  expect(actor.getSnapshot().matches('cargando')).toBe(true)   // ventana observable

  d.resolver({ id: '7', nombre: 'Ana' })
  const fin = await waitFor(actor, (s) => s.matches('exito'))
  expect(fin.context.usuario?.nombre).toBe('Ana')
  actor.stop()
})
