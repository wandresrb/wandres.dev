const limpiezas: string[] = []
const conSondeo = tablero.provide({
  actors: {
    sondeo: fromCallback(({ sendBack }) => {
      sendBack({ type: 'TIC', n: 1 })
      return () => limpiezas.push('sondeo')
    }),
  },
})
const actor = createActor(conSondeo).start()
actor.send({ type: 'OBSERVAR' })
actor.send({ type: 'PARAR' })          // sale del estado que invoca
expect(limpiezas).toEqual(['sondeo'])
