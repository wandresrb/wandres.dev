import { setup, createActor } from 'xstate'

const compra = setup({
  types: {} as {
    context: { intentos: number }
    events:
      | { type: 'PAGAR' }
      | { type: 'AUTORIZAR' }
      | { type: 'RECHAZAR' }
      | { type: 'CANCELAR' }
  },
}).createMachine({
  id: 'compra',
  initial: 'carrito',
  context: { intentos: 0 },
  states: {
    carrito: { on: { PAGAR: 'pago' } },
    pago: {
      initial: 'validando',           // contrato del nodo compuesto
      entry: 'abrirPasarela',
      exit: 'cerrarPasarela',
      states: {
        validando: { on: { AUTORIZAR: 'autorizado', RECHAZAR: 'rechazado' } },
        rechazado: { on: { PAGAR: 'validando' } },
        autorizado: { type: 'final' },
      },
      on: { CANCELAR: 'carrito' },    // declarado UNA vez para los tres hijos
      onDone: 'confirmada',
    },
    confirmada: { type: 'final' },
  },
})
