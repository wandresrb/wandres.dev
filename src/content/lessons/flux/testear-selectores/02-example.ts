import { describe, it, expect } from 'vitest'
import { selectVisibles, selectTotalPorEstado } from './todosSelectors'
import type { RootState } from '../store'

const estado = {
  todos: {
    entidades: {
      a1: { id: 'a1', hecho: false, prioridad: 3 },
      b2: { id: 'b2', hecho: true, prioridad: 1 },
    },
    ids: ['a1', 'b2'],
    filtro: 'pendientes',
  },
} as RootState

it('deriva el valor correcto', () => {
  expect(selectVisibles(estado).map((t) => t.id)).toEqual(['a1'])
})

it('conserva la identidad del resultado ante el mismo estado', () => {
  expect(selectVisibles(estado)).toBe(selectVisibles(estado))
})

it('recomputa cuando cambia una entrada relevante', () => {
  const otro = { ...estado, todos: { ...estado.todos, filtro: 'hechos' } } as RootState
  expect(selectVisibles(otro)).not.toBe(selectVisibles(estado))
})
