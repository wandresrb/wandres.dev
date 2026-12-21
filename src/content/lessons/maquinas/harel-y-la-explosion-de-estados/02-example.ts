import { createMachine } from 'xstate'

// FSM plana: la misma salida de emergencia repetida en cada estado
const semaforo = createMachine({
  id: 'semaforo',
  initial: 'verde',
  states: {
    verde: { on: { TICK: 'ambar', AVERIA: 'intermitente' } },
    ambar: { on: { TICK: 'rojo', AVERIA: 'intermitente' } },
    rojo: { on: { TICK: 'verde', AVERIA: 'intermitente' } },
    intermitente: { on: { REPARAR: 'rojo' } },
  },
})
