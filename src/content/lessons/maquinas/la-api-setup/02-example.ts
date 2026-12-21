// XState v4: la maquina se escribe antes de que existan sus nombres
const maquina = createMachine(
  {
    schema: {
      context: {} as { usuario: string | null },
      events: {} as { type: 'ENTRAR'; nombre: string },
    },
    tsTypes: {} as import('./maquina.typegen').Typegen0, // generado por una CLI
    initial: 'anonimo',
    states: {
      anonimo: { on: { ENTRAR: { target: 'dentro', actions: 'asignaUsuario' } } },
    },
  },
  { actions: { asignaUsuario: assign({ usuario: (_, e) => e.nombre }) } },
)
