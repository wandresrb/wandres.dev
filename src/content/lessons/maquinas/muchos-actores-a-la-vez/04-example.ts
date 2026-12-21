import { createActor } from 'xstate'

let vivos = 0
const actor = createActor(maquina, {
  inspect: (ev) => {
    if (ev.type === '@xstate.actor') vivos++
    if (ev.type === '@xstate.snapshot' && ev.snapshot.status === 'done') vivos--
  },
})
setInterval(() => console.log('actores vivos', vivos), 2000)
