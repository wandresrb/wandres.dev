const entradas: unknown[] = []
const conEspia = perfil.provide({
  actors: {
    cargarUsuario: fromPromise(async ({ input }) => {
      entradas.push(input)
      return { id: '7', nombre: 'Ana' }
    }),
  },
})
const actor = createActor(conEspia).start()
actor.send({ type: 'CARGAR', id: '7' })
await waitFor(actor, (s) => s.matches('exito'))
expect(entradas).toEqual([{ id: '7' }])
