// Las hojas anidan: una arquitectura formal aloja maquinas,
// una maquina lleva signals o valores planos en su contexto.
const maquinaPago = createMachine({
  context: { intentos: 0 },      // estado plano dentro de la maquina
  initial: 'idle',
  states: { idle: {}, cobrando: {}, error: {}, ok: {} },
});
// y el reducer de una arquitectura formal puede delegar este flujo a la maquina
