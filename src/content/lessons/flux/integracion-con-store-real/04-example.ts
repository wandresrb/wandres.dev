import { screen } from '@testing-library/react'
import { renderWithProviders } from '../test/utils'
import { ListaTareas } from './ListaTareas'

it('marca una tarea como hecha al hacer clic', async () => {
  const { usuario } = renderWithProviders(<ListaTareas />, {
    preloadedState: {
      todos: { entidades: { a1: { id: 'a1', texto: 'leer', hecho: false } }, ids: ['a1'], filtro: 'todos' },
    },
  })
  await usuario.click(screen.getByRole('checkbox', { name: /leer/i }))
  expect(screen.getByRole('checkbox', { name: /leer/i })).toBeChecked()
})
