import { createActor } from 'xstate'
import { alternador } from './alternador'

const actor = createActor(alternador)

const sub = actor.subscribe((snapshot) => {
  console.log(snapshot.value)
})

actor.start()                     // imprime 'inactivo'
actor.send({ type: 'ALTERNAR' })  // imprime 'activo'
actor.send({ type: 'ALTERNAR' })  // imprime 'inactivo'

sub.unsubscribe()
actor.stop()
