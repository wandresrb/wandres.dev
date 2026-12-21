import { createActor } from 'xstate'
import { maquina } from './maquina'

let inspect
if (import.meta.env.DEV) {
  const mod = await import('@statelyai/inspect')
  inspect = mod.createBrowserInspector().inspect
}

const actor = createActor(maquina, { inspect })
actor.start()
