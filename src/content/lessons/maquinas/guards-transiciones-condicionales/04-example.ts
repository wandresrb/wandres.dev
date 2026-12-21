guards: {
  saldoMinimo: ({ context }, params: { min: number }) => context.saldo >= params.min,
}
// en la transicion, con parametros distintos segun el caso:
guard: { type: 'saldoMinimo', params: { min: 50 } }
