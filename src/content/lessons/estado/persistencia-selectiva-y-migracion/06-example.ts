// Guarda blobs reales de versiones pasadas y afirma que migran bien.
test('migra v1 hasta la version actual sin perder datos', () => {
  const v1 = { version: 1, estado: { lang: 'es', oscuro: true, borrador: 'hola' } }
  const actual = migrar(v1)
  expect(actual.idioma).toBe('es')                   // renombrado en v1 -> v2
  expect(actual.tema).toBe('oscuro')                 // tipo cambiado en v2 -> v3
  expect(actual.borrador).toEqual({ texto: 'hola' }) // partido en v3
})
