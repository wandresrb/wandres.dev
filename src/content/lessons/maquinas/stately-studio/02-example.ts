import { setup, assign, fromPromise } from 'xstate'

export const pago = setup({
  types: {
    context: {} as { intentos: number; error: string | null },
    events: {} as { type: 'PAGAR' } | { type: 'REINTENTAR' },
  },
  // Implementaciones: viven en el repositorio, el lienzo solo ve sus nombres.
  actions: {
    contarIntento: assign({ intentos: ({ context }) => context.intentos + 1 }),
    limpiarError: assign({ error: null }),
  },
  guards: {
    quedanIntentos: ({ context }) => context.intentos < 3,
  },
  actors: {
    cobrar: fromPromise(async () => {
      const res = await fetch('/api/cobro', { method: 'POST' })
      if (!res.ok) throw new Error('cobro rechazado')
      return res.json()
    }),
  },
}).createMachine({
  // Esqueleto: esto es lo que el lienzo dibuja y devuelve.
  id: 'pago',
  initial: 'listo',
  context: { intentos: 0, error: null },
  states: {
    listo: {
      on: { PAGAR: { target: 'cobrando', actions: 'contarIntento' } },
    },
    cobrando: {
      invoke: {
        src: 'cobrar',
        onDone: 'hecho',
        onError: [
          { target: 'fallido', guard: 'quedanIntentos' },
          { target: 'agotado' },
        ],
      },
    },
    fallido: { on: { REINTENTAR: { target: 'cobrando', actions: 'limpiarError' } } },
    hecho: { type: 'final' },
    agotado: { type: 'final' },
  },
})
