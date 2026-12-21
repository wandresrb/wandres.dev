// Un model checker de veinte lineas: todos los caminos, un invariante.
import { getSimplePaths } from '@xstate/graph'
import { cobro } from './cobro'

const caminos = getSimplePaths(cobro, {
  events: [{ type: 'PAGAR' }, { type: 'CANCELAR' }, { type: 'CADUCA' }],
})

for (const camino of caminos) {
  // Seguridad: en ningun camino se cobra dos veces.
  const cobros = camino.steps.filter((s) => s.state.matches('cobrando')).length
  const exitos = camino.steps.filter((s) => s.state.matches('hecho')).length
  if (exitos > 0 && cobros > 1) {
    throw new Error(`Camino inseguro: ${camino.steps.map((s) => s.event.type).join(' ')}`)
  }
  // Ausencia de agujeros negros: todo final del camino sale o es final.
  const ultimo = camino.state
  if (!ultimo.status.includes('done') && ultimo.can({ type: 'PAGAR' }) === false) {
    console.warn('Estado sin salida alcanzable', ultimo.value)
  }
}
