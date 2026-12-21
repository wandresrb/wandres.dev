import { describe, it, expect, beforeEach } from 'vitest'
import { selectVisibles } from './todosSelectors'

beforeEach(() => selectVisibles.resetRecomputations())

it('no recomputa cuando cambia una rama ajena', () => {
  const s1 = { todos: rama, ui: { modal: false } } as RootState
  const s2 = { todos: rama, ui: { modal: true } } as RootState
  selectVisibles(s1)
  selectVisibles(s2)
  expect(selectVisibles.recomputations()).toBe(1)
})

it('la funcion de resultado se puede probar aislada', () => {
  const salida = selectVisibles.resultFunc(
    { a1: { id: 'a1', hecho: false } },
    'pendientes',
  )
  expect(salida.map((t) => t.id)).toEqual(['a1'])
})
