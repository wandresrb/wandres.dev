import { createActor } from 'xstate'
import { maquina } from './maquina'

const actor = createActor(maquina).start()
const N = 100_000
const inicio = performance.now()
for (let i = 0; i < N; i++) {
  actor.send({ type: 'TICK', valor: i })
}
const total = performance.now() - inicio
console.log(`${(total / N * 1000).toFixed(2)} microsegundos por evento`)
