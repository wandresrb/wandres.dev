import { createActor } from 'xstate'
import { createBrowserInspector } from '@statelyai/inspect'
import { maquina } from './maquina'

const { inspect } = createBrowserInspector()

const actor = createActor(maquina, { inspect })
actor.start()

actor.send({ type: 'ENVIAR' })
actor.send({ type: 'OK' })
// cada send se ilumina en el diagrama abierto en el navegador
