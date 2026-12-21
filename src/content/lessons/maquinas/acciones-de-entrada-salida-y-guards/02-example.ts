import { setup, assign } from 'xstate'

const cargador = setup({
  types: {} as { context: { intentos: number; max: number } },
  actions: {
    mostrarSpinner: () => ui.spinner(true),
    ocultarSpinner: () => ui.spinner(false),
    contarIntento: assign({ intentos: ({ context }) => context.intentos + 1 }),
  },
  guards: {
    quedanIntentos: ({ context }) => context.intentos < context.max,
  },
}).createMachine({
  id: 'cargador',
  initial: 'inactivo',
  context: { intentos: 0, max: 3 },
  states: {
    inactivo: { on: { PEDIR: 'cargando' } },
    cargando: {
      entry: ['mostrarSpinner', 'contarIntento'], // efectos al ENTRAR
      exit: 'ocultarSpinner', // efecto al SALIR, por cualquier via
      on: { OK: 'exito', FALLO: 'evaluando' },
    },
    evaluando: {
      on: {
        REINTENTAR: [
          { target: 'cargando', guard: 'quedanIntentos' }, // solo si quedan
          { target: 'error' }, // candidato de reserva sin condicion
        ],
      },
    },
    exito: { type: 'final' },
    error: { type: 'final' },
  },
})
