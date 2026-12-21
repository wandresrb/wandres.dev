import { createActor } from 'xstate'

const actor = createActor(recurso).start()
actor.send({ type: 'PIDE' })
actor.send({ type: 'RECHAZA', error: 'timeout' })

const s = actor.getSnapshot()
s.value           // 'error'  -> el modo cualitativo
s.context.error   // 'timeout' -> el dato cuantitativo que lo acompana
s.matches('error') // true
