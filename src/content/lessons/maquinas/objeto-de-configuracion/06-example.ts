import { createMachine } from 'xstate'

const cliente = createMachine({
  id: 'cliente',
  initial: 'desconectado',
  states: {
    desconectado: {
      on: { CONECTAR: 'conectado' },
    },
    conectado: {
      initial: 'inactivo',
      states: {
        inactivo: {
          on: { SINCRONIZAR: 'sincronizando' },
        },
        sincronizando: {
          on: { LISTO: 'inactivo' },
        },
      },
      on: { DESCONECTAR: 'desconectado' },
    },
  },
})
