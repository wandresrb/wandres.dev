import { setup } from 'xstate'

export const reproductor = setup({
  types: {
    context: {} as { posicion: number },
    events: {} as
      | { type: 'CARGAR' }
      | { type: 'PLAY' }
      | { type: 'PAUSA' }
      | { type: 'FIN' },
  },
}).createMachine({
  id: 'reproductor',
  initial: 'inactivo',
  context: { posicion: 0 },
  states: {
    inactivo:      { on: { CARGAR: 'cargando' } },
    cargando:      { on: { PLAY: 'reproduciendo' } },
    reproduciendo: { on: { PAUSA: 'pausado', FIN: 'terminado' } },
    pausado:       { on: { PLAY: 'reproduciendo' } },
    terminado:     { on: { CARGAR: 'cargando' } },
  },
})
