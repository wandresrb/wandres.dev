import { createActor } from 'xstate'
import { alternador } from './alternador'

const a1 = createActor(alternador).start()
const a2 = createActor(alternador).start()

a1.send({ type: 'ALTERNAR' })

a1.getSnapshot().value   // 'activo'
a2.getSnapshot().value   // 'inactivo'
