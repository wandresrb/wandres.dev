import { setup, assign } from 'xstate'

const recurso = setup({
  types: {
    context: {} as { intentos: number; datos: string | null; error: string | null },
    events: {} as
      | { type: 'PIDE' }
      | { type: 'RESUELVE'; datos: string }
      | { type: 'RECHAZA'; error: string },
  },
}).createMachine({
  id: 'recurso',
  context: { intentos: 0, datos: null, error: null },   // estado extendido inicial
  initial: 'inactivo',
  states: {
    inactivo: { on: { PIDE: 'cargando' } },
    cargando: { on: { RESUELVE: 'exito', RECHAZA: 'error' } },
    exito: {},
    error: { on: { PIDE: 'cargando' } },
  },
})
