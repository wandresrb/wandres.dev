import { initialTransition, transition } from 'xstate'
import { alternador } from './alternador'

const [estado0] = initialTransition(alternador)
const [estado1] = transition(alternador, estado0, { type: 'ALTERNAR' })
const [estado2] = transition(alternador, estado1, { type: 'ALTERNAR' })

estado0.value   // 'inactivo'
estado1.value   // 'activo'
estado2.value   // 'inactivo'
