import { setup, assign } from 'xstate'

// El gestor de proceso: su estado ES el punto de la conversacion,
// y cada camino de fallo tiene su compensacion declarada.
export const reserva = setup({
  types: {
    context: {} as { asiento: boolean; pago: boolean },
    events: {} as
      | { type: 'ASIENTO_OK' }
      | { type: 'ASIENTO_FALLO' }
      | { type: 'ASIENTO_LIBERADO' }
      | { type: 'PAGO_OK' }
      | { type: 'PAGO_FALLO' },
  },
}).createMachine({
  initial: 'reservandoAsiento',
  context: { asiento: false, pago: false },
  states: {
    reservandoAsiento: {
      on: {
        ASIENTO_OK: { target: 'cobrando', actions: assign({ asiento: true }) },
        ASIENTO_FALLO: 'rechazada',
      },
    },
    cobrando: {
      on: {
        PAGO_OK: { target: 'confirmada', actions: assign({ pago: true }) },
        PAGO_FALLO: 'liberandoAsiento',
      },
    },
    liberandoAsiento: { on: { ASIENTO_LIBERADO: 'rechazada' } },
    confirmada: { type: 'final' },
    rechazada: { type: 'final' },
  },
})
