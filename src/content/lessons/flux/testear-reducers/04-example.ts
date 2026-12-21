import { describe, it, expect } from 'vitest'
import * as fc from 'fast-check'
import reducer, { anadido, eliminado } from './todosSlice'
import slice from './todosSlice'

const plegar = (acciones: ReturnType<typeof anadido>[]) =>
  acciones.reduce(reducer, slice.getInitialState())

it('los ids nunca contienen duplicados', () => {
  fc.assert(
    fc.property(fc.array(fc.uuid()), (ids) => {
      const estado = plegar(ids.map((id) => anadido({ id, texto: 't' })))
      return new Set(estado.ids).size === estado.ids.length
    }),
  )
})
