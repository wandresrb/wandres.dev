import { createMachine } from 'xstate'

const reproductor = createMachine({
  id: 'reproductor',
  initial: 'encendido',
  states: {
    encendido: {
      initial: 'pausado', // al entrar en encendido, se arranca aqui
      states: {
        pausado: { on: { PLAY: 'reproduciendo' } },
        reproduciendo: { on: { PAUSE: 'pausado' } },
      },
      on: { APAGAR: 'apagado' }, // declarado UNA vez: cubre todos los subestados
    },
    apagado: { on: { ENCENDER: 'encendido' } },
  },
})
