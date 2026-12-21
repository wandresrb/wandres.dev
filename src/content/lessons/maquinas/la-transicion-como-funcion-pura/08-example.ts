const casos = [
  ['vacio', { type: 'ESCRIBIR', campo: 'correo', valor: 'x' }, 'editando'],
  ['editando', { type: 'ENVIAR' }, 'enviando'],
  ['enviando', { type: 'EXITO' }, 'hecho'],
  ['enviando', { type: 'FALLO', motivo: 'red' }, 'error'],
  ['error', { type: 'REINTENTAR' }, 'enviando'],
  ['hecho', { type: 'ENVIAR' }, 'hecho'],
] as const

test.each(casos)('%s con %o va a %s', (origen, evento, destino) => {
  const desde = formulario.resolveState({ value: origen })
  expect(transition(formulario, desde, evento)[0].value).toBe(destino)
})
