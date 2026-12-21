import { createActor } from 'xstate'
import { createBrowserInspector } from '@statelyai/inspect'
import { maquina } from './maquina'

const inspector = createBrowserInspector({
  // No abre la vista hasta que se llama a su metodo start.
  autoStart: false,
  // Descarta el ruido interno: temporizadores, resoluciones de invoke, etc.
  filter: (ev) => {
    if (ev.type !== '@xstate.event') return true
    return !ev.event.type.startsWith('xstate.')
  },
})

const actor = createActor(maquina, { inspect: inspector.inspect })
actor.start()

document.querySelector('#depurar')?.addEventListener('click', () => inspector.start())
