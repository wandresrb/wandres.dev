import { describe, it, expect } from 'vitest'
import { setupStore } from '../store'
import { anadido, alternado } from './todosSlice'
import { selectPendientesPorPrioridad } from './todosSelectors'

const construirEstado = () => {
  const store = setupStore()
  store.dispatch(anadido({ id: 'a1', prioridad: 3 }))
  store.dispatch(anadido({ id: 'b2', prioridad: 9 }))
  store.dispatch(alternado('b2'))
  return store.getState()
}

it('ordena por prioridad descendente y excluye los hechos', () => {
  const ids = selectPendientesPorPrioridad(construirEstado()).map((t) => t.id)
  expect(ids).toEqual(['a1'])
})
