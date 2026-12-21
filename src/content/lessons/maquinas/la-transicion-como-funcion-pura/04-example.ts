const eventos = [
  { type: 'ESCRIBIR', campo: 'correo', valor: 'a@b.c' },
  { type: 'ENVIAR' },
  { type: 'FALLO', motivo: 'red' },
  { type: 'REINTENTAR' },
] as const

const final = eventos.reduce(
  (snap, ev) => transition(formulario, snap, ev)[0],
  initialTransition(formulario)[0],
)

expect(final.value).toBe('enviando')
expect(final.context.intentos).toBe(2)
expect(final.context.correo).toBe('a@b.c')   // sobrevivio al fallo
