import { createActor } from 'xstate'
import { createWebSocketInspector } from '@statelyai/inspect'
import { flujoDePedido } from './flujo-de-pedido'

const inspector = createWebSocketInspector({ url: 'ws://localhost:8080' })
inspector.start()

const actor = createActor(flujoDePedido, { inspect: inspector.inspect })
actor.start()
