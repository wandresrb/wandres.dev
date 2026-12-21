import { createActor } from 'xstate'

const actor = createActor(maquinaBajoTest).start()
actor.send({ type: 'CARGA' })
// tras resolver el actor mockeado:
actor.getSnapshot().matches('exito')          // true
actor.getSnapshot().context.datos             // 'datos de prueba'
