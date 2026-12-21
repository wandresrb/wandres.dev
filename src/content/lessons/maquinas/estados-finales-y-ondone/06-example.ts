import { createActor, createMachine } from 'xstate'

const pedido = createMachine({
  id: 'pedido',
  initial: 'abierto',
  context: { total: 42 },
  states: {
    abierto: { on: { CONFIRMAR: 'cerrado' } },
    cerrado: { type: 'final' },
  },
  output: ({ context }) => ({ total: context.total }),
})

const actor = createActor(pedido).start()
actor.send({ type: 'CONFIRMAR' })

const snapshot = actor.getSnapshot()
snapshot.status   // 'done'
snapshot.output   // { total: 42 }
