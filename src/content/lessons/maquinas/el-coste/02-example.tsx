import { setup } from 'xstate'
import { useMachine } from '@xstate/react'

// Sobreingenieria: una maquina para lo que es un booleano.
const interruptor = setup({
  types: { events: {} as { type: 'TOGGLE' } },
}).createMachine({
  id: 'interruptor',
  initial: 'apagado',
  states: {
    apagado:   { on: { TOGGLE: 'encendido' } },
    encendido: { on: { TOGGLE: 'apagado' } },
  },
})

function Interruptor() {
  const [snap, send] = useMachine(interruptor)
  return <button onClick={() => send({ type: 'TOGGLE' })}>{snap.matches('encendido') ? 'ON' : 'OFF'}</button>
}

// La version honesta: el problema entero, sin dependencias.
function InterruptorSimple() {
  const [on, setOn] = useState(false)
  return <button onClick={() => setOn((v) => !v)}>{on ? 'ON' : 'OFF'}</button>
}
