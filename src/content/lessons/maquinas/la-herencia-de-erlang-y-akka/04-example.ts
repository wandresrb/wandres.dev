import { createActor } from 'xstate'

// Reiniciar sin amnesia: la instantanea guardada es el punto conocido al que volver.
const actor = createActor(supervisado, {
  snapshot: recuperarInstantanea(), // indefinido en el primer arranque
})
actor.subscribe(() => guardarInstantanea(actor.getPersistedSnapshot()))
actor.start()
