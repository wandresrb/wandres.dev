import { createMachine } from 'xstate'

const pago = createMachine({
  id: 'pago',
  initial: 'formulario',
  states: {
    formulario: {
      on: { ENVIAR: 'procesando' },
    },
    procesando: {
      on: { OK: 'completado', FALLO: 'formulario' },
    },
    completado: {
      type: 'final',
    },
  },
})
