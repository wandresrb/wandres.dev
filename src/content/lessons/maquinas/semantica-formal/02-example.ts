// Las trazas no se escriben: se derivan del grafo.
import { getShortestPaths } from '@xstate/graph'

const caminos = getShortestPaths(maquinaCheckout, {
  events: [{ type: 'AÑADIR' }, { type: 'PAGAR' }, { type: 'CANCELAR' }],
})

// Cada camino es una secuencia de eventos que alcanza una configuracion.
// Ejecutarlos todos contra la UI real es cobertura por construccion,
// no por buena voluntad de quien escribe los tests.
