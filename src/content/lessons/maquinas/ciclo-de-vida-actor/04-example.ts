cargando: {
  invoke: { id: 'busqueda', src: 'buscar', input: ({ context }) => ({ q: context.q }) },
  on: {
    // transicion interna: sin target, el actor invocado sigue vivo
    TECLA: { actions: assign({ q: ({ event }) => event.q }) },
    // reentrada externa: reinicia el actor desde cero
    RELANZAR: { target: 'cargando', reenter: true },
  },
}
