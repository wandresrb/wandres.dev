type Contexto = {
  cache: Record<string, { dato: Ficha; en: number }>
  claveActual: string
}

const maquina = setup({
  guards: {
    yaLoTengoFresco: ({ context }) => {
      const entrada = context.cache[context.claveActual]
      return entrada !== undefined && Date.now() - entrada.en < 60_000
    },
  },
  actions: {
    guardar: assign({
      cache: ({ context, event }) => ({
        ...context.cache,
        [context.claveActual]: { dato: event.output, en: Date.now() },
      }),
    }),
    invalidarTodo: assign({ cache: {} }),
  },
}).createMachine({
  states: {
    decidiendo: {
      always: [{ target: 'listo', guard: 'yaLoTengoFresco' }, { target: 'leyendo' }],
    },
    leyendo: { invoke: { src: 'leerFicha', onDone: { target: 'listo', actions: 'guardar' } } },
    listo: { on: { OTRA_FICHA: { target: 'decidiendo', actions: 'elegirClave' } } },
  },
})
