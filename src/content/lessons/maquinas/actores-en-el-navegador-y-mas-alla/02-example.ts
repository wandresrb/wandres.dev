import { setup, assign, sendTo, fromCallback } from 'xstate'

const puente = fromCallback<{ type: string }>(({ sendBack, receive }) => {
  const worker = new Worker(new URL('./calculo.ts', import.meta.url), { type: 'module' })
  worker.onmessage = (ev) => sendBack(ev.data)   // el buzon del padre
  receive((evento) => worker.postMessage(evento)) // el buzon del worker
  return () => worker.terminate()                 // fin de vida del actor
})

export const panel = setup({
  types: {
    context: {} as { resultado: number | null },
    events: {} as { type: 'CALCULAR' } | { type: 'RESULTADO'; valor: number },
  },
  actors: { puente },
}).createMachine({
  initial: 'listo',
  context: { resultado: null },
  invoke: { id: 'motor', src: 'puente', systemId: 'motor' },
  states: {
    listo: {
      on: {
        CALCULAR: { actions: sendTo('motor', { type: 'CALCULAR' }) },
        RESULTADO: { actions: assign({ resultado: ({ event }) => event.valor }) },
      },
    },
  },
})
