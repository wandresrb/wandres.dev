import { assign, stopChild } from 'xstate'

// spawn: el actor persiste en el contexto, cruza transiciones
on: {
  ABRIR: {
    actions: assign({
      conexion: ({ spawn }) => spawn('socket', { id: 'ws', input: { url: '/ws' } }),
    }),
  },
  CERRAR: { actions: stopChild('ws') },
}
