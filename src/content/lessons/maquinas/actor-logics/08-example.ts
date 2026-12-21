import { fromTransition } from 'xstate'

const contador = fromTransition(
  (estado, evento: { type: 'INC' } | { type: 'DEC' }) => {
    switch (evento.type) {
      case 'INC':
        return { n: estado.n + 1 }
      case 'DEC':
        return { n: estado.n - 1 }
      default:
        return estado
    }
  },
  { n: 0 },
)
