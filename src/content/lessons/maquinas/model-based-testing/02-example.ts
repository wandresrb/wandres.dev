import { createTestModel } from '@xstate/test'
import { caja } from './caja'

const modelo = createTestModel(caja)

describe('caja de pago', () => {
  for (const camino of modelo.getShortestPaths()) {
    it(camino.description, async () => {
      await camino.test(contratos)
    })
  }
})
