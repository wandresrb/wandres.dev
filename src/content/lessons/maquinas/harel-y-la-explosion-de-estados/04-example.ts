const semaforo = createMachine({
  id: 'semaforo',
  initial: 'operativo',
  states: {
    operativo: {
      initial: 'verde',
      states: {
        verde: { on: { TICK: 'ambar' } },
        ambar: { on: { TICK: 'rojo' } },
        rojo: { on: { TICK: 'verde' } },
      },
      on: { AVERIA: 'intermitente' }, // UNA arista cubre los tres subestados
    },
    intermitente: { on: { REPARAR: 'operativo' } },
  },
})
