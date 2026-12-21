import { describe, it, expect } from 'vitest'
import reducer, { anadido, alternado, eliminado } from './todosSlice'
import type { TodosState } from './todosSlice'

const base: TodosState = {
  entidades: { a1: { id: 'a1', texto: 'leer', hecho: false } },
  ids: ['a1'],
  filtro: 'todos',
}

describe('todosSlice', () => {
  it('devuelve el estado inicial cuando no hay estado previo', () => {
    expect(reducer(undefined, { type: 'accion/desconocida' })).toEqual({
      entidades: {}, ids: [], filtro: 'todos',
    })
  })

  it('anade un todo al final y no toca los existentes', () => {
    const siguiente = reducer(base, anadido({ id: 'b2', texto: 'dormir' }))
    expect(siguiente.ids).toEqual(['a1', 'b2'])
    expect(siguiente.entidades.a1).toBe(base.entidades.a1) // reparto estructural
  })

  it('ignora acciones que no le pertenecen', () => {
    expect(reducer(base, { type: 'otroSlice/algo' })).toBe(base)
  })
})
