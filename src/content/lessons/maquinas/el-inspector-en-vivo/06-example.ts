import { createActor } from 'xstate'
import { maquina } from './maquina'

type Traza = Array<{ type: string; [k: string]: unknown }>

export function grabar() {
  const traza: Traza = []
  const actor = createActor(maquina, {
    inspect: (ev) => {
      if (ev.type !== '@xstate.event') return
      if (ev.event.type.startsWith('xstate.')) return
      traza.push(ev.event)
    },
  })
  return { actor, traza }
}

export function reproducir(traza: Traza) {
  const copia = createActor(maquina)
  copia.start()
  for (const evento of traza) copia.send(evento as never)
  return copia.getSnapshot()
}
