import { getShortestPaths, getSimplePaths } from '@xstate/graph'

const minimos = getShortestPaths(pedido, { events: alfabeto })
const simples = getSimplePaths(pedido, { events: alfabeto })

for (const camino of minimos) {
  const eventos = camino.steps.map((paso) => paso.event.type).join(' -> ')
  console.log(`${JSON.stringify(camino.state.value)}: ${eventos}`)
}

expect(minimos.length).toBe(alcanzables.size)
