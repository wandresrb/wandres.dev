import { getAdjacencyMap } from '@xstate/graph'
import { pedido } from './pedido'

const alfabeto = [
  { type: 'ANADIR', sku: 'A1' },
  { type: 'PAGAR' },
  { type: 'FALLO_PAGO' },
  { type: 'REINTENTAR' },
  { type: 'CANCELAR' },
] as const

const mapa = getAdjacencyMap(pedido, { events: alfabeto })

const alcanzables = new Set(
  Object.values(mapa).map((nodo) => JSON.stringify(nodo.state.value)),
)
