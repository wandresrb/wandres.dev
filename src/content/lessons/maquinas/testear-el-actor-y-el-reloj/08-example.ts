const vistos: string[] = []
const actor = createActor(maquinaCarga)
actor.subscribe((s) => vistos.push(JSON.stringify(s.value)))
actor.start()

actor.send({ type: 'CARGAR', id: '7' })
await waitFor(actor, (s) => s.matches('exito'))

expect(vistos).toEqual(['"inactivo"', '"cargando"', '"exito"'])
