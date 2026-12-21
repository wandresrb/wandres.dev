const enviando = formulario.resolveState({
  value: 'enviando',
  context: { correo: 'a@b.c', intentos: 1 },
})

const [tras] = transition(formulario, enviando, { type: 'FALLO', motivo: 'red' })
expect(tras.value).toBe('error')
expect(tras.context.intentos).toBe(1)
