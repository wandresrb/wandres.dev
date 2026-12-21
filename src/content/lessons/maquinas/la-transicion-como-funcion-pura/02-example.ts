import { initialTransition, transition } from 'xstate'
import { formulario } from './formulario'

const [s0] = initialTransition(formulario)
const [s1, acciones] = transition(formulario, s0, {
  type: 'ESCRIBIR',
  campo: 'correo',
  valor: 'ana@ejemplo.com',
})

expect(s0.value).toBe('vacio')
expect(s1.value).toBe('editando')
expect(s1.context.correo).toBe('ana@ejemplo.com')
expect(acciones).toHaveLength(0)
