import { sendTo } from 'xstate'

cargando: {
  invoke: {
    id: 'carga',
    src: 'cargarUsuario',
    input: ({ context }) => ({ userId: context.userId }),
  },
  on: {
    ABORTAR: { actions: sendTo('carga', { type: 'CANCELAR' }) },
  },
}
