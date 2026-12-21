const actor = createActor(reproductor).start()
actor.send({ type: 'PLAY' })
actor.getSnapshot().value // { encendido: 'reproduciendo' }
