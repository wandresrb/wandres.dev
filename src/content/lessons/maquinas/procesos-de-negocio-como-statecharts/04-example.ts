import { setup, assign } from 'xstate'

type Pedido = { id: string; total: number; motivo: string | null }

export const pedido = setup({
  types: {
    context: {} as Pedido,
    events: {} as
      | { type: 'PAGO_CONFIRMADO'; referencia: string }
      | { type: 'CANCELAR'; motivo: string; actor: 'cliente' | 'operador' }
      | { type: 'PRUEBA_DE_ENTREGA' },
  },
  guards: {
    cancelacionPermitida: ({ event }) => event.type === 'CANCELAR' && event.motivo.length > 0,
  },
}).createMachine({
  id: 'pedido',
  initial: 'pendiente',
  context: ({ input }: { input: Pedido }) => input,
  states: {
    pendiente: {
      on: {
        PAGO_CONFIRMADO: 'pagado',
        CANCELAR: { target: 'cancelado', guard: 'cancelacionPermitida' },
      },
      after: { PLAZO_DE_PAGO: 'caducado' },
    },
    pagado: { on: { CANCELAR: { target: 'reembolsando', guard: 'cancelacionPermitida' } } },
    reembolsando: { on: { ABONO_OK: 'cancelado' } },
    caducado: { type: 'final' },
    cancelado: { type: 'final' },
  },
})
