// Los caminos del modelo son la lista de criterios de aceptacion.
import { getShortestPaths } from '@xstate/graph'
import { pago } from './pago'

const caminos = getShortestPaths(pago, {
  events: [{ type: 'PAGAR' }, { type: 'CANCELAR' }, { type: 'CADUCA_SESION' }],
})

for (const camino of caminos) {
  const eventos = camino.steps.map((s) => s.event.type).join(' luego ')
  console.log(`${eventos} termina en ${JSON.stringify(camino.state.value)}`)
}
