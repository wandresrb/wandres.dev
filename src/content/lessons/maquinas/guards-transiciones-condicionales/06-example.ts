import { and, or, not } from 'xstate'

// retira solo si hay fondos, la cuenta no esta bloqueada, y ademas
// es horario habil O el monto es pequeno
guard: and([
  'hayFondos',
  not('cuentaBloqueada'),
  or(['horarioHabil', { type: 'saldoMinimo', params: { min: 0 } }]),
])
