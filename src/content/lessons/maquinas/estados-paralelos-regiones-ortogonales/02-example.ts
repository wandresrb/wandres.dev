import { setup } from 'xstate'

const editor = setup({
  types: {} as {
    events:
      | { type: 'ESCRIBIR' }
      | { type: 'SELECCIONAR' }
      | { type: 'SOLTAR' }
      | { type: 'GUARDAR' }
      | { type: 'GUARDADO' }
      | { type: 'RED_CAIDA' }
      | { type: 'RED_OK' }
  },
}).createMachine({
  id: 'editor',
  type: 'parallel',           // sin initial: se activan TODAS las regiones
  states: {
    edicion: {
      initial: 'inactivo',
      states: {
        inactivo: { on: { ESCRIBIR: 'escribiendo', SELECCIONAR: 'seleccionando' } },
        escribiendo: { on: { SELECCIONAR: 'seleccionando' } },
        seleccionando: { on: { SOLTAR: 'inactivo' } },
      },
    },
    guardado: {
      initial: 'limpio',
      states: {
        limpio: { on: { ESCRIBIR: 'sucio' } },
        sucio: { on: { GUARDAR: 'guardando' } },
        guardando: { on: { GUARDADO: 'limpio' } },
      },
    },
    conexion: {
      initial: 'online',
      states: {
        online: { on: { RED_CAIDA: 'offline' } },
        offline: { on: { RED_OK: 'online' } },
      },
    },
  },
})
