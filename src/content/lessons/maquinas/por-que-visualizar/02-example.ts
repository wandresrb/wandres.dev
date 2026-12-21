import { createMachine } from 'xstate'

export const pedido = createMachine({
  id: 'pedido',
  initial: 'borrador',
  states: {
    borrador: { on: { ENVIAR: 'revision' } },
    revision: {
      on: { APROBAR: 'listo', DEVOLVER: 'borrador' },
    },
    listo: { type: 'final' },
  },
})

// Nada de esto arranca la maquina: solo la interroga como dato.
const nombres = Object.keys(pedido.config.states ?? {})
const finales = nombres.filter((n) => pedido.config.states?.[n]?.type === 'final')
