import { setup, assign } from 'xstate'

type Datos = { nombre: string; email: string; calle: string; ciudad: string; tarjeta: string }

export const alta = setup({
  types: {
    context: {} as { datos: Partial<Datos> },
    events: {} as
      | { type: 'SIGUIENTE'; parche: Partial<Datos> }
      | { type: 'ATRAS' }
      | { type: 'CONFIRMAR' },
  },
  actions: {
    acumular: assign({
      datos: ({ context, event }) =>
        event.type === 'SIGUIENTE' ? { ...context.datos, ...event.parche } : context.datos,
    }),
  },
}).createMachine({
  id: 'alta',
  initial: 'datos',
  context: { datos: {} },
  states: {
    datos: { on: { SIGUIENTE: { target: 'direccion', actions: 'acumular' } } },
    direccion: {
      on: { SIGUIENTE: { target: 'pago', actions: 'acumular' }, ATRAS: 'datos' },
    },
    pago: {
      on: { SIGUIENTE: { target: 'revision', actions: 'acumular' }, ATRAS: 'direccion' },
    },
    revision: { on: { CONFIRMAR: 'enviado', ATRAS: 'pago' } },
    enviado: { type: 'final' },
  },
})
