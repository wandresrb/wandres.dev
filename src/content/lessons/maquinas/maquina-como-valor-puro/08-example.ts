import { initialTransition, transition } from 'xstate'
import { alternador } from './alternador'

const [s0] = initialTransition(alternador)
const [s1] = transition(alternador, s0, { type: 'ALTERNAR' })

// aserciones puras, sin runtime ni temporizadores
expect(s0.value).toBe('inactivo')
expect(s1.value).toBe('activo')
