const actor = createActor(formato).start()
actor.send({ type: 'TOGGLE_NEGRITA' })
actor.send({ type: 'TOGGLE_SUBRAYADO' })
actor.getSnapshot().value // { negrita: 'on', cursiva: 'off', subrayado: 'on' }
