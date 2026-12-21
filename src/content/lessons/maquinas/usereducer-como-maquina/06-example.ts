const muestras: Estado[] = [
  { status: 'inactivo' }, { status: 'cargando', intento: 1 },
  { status: 'listo', datos: [] }, { status: 'fallo', error: 'x', intento: 3 },
]
const eventos: Evento[] = [{ type: 'PEDIR' }, { type: 'RESUELTO', datos: [] }, { type: 'REINTENTAR' }]

test('el reducer no inventa estados ni saltos', () => {
  const observadas: string[] = []
  for (const e of muestras) for (const ev of eventos) {
    const siguiente = reducer(e, ev)
    expect(['inactivo', 'cargando', 'listo', 'fallo']).toContain(siguiente.status)
    if (siguiente !== e) observadas.push(`${e.status} --${ev.type}--> ${siguiente.status}`)
  }
  expect(observadas).toMatchSnapshot()                 // la tabla que el reducer nunca declaro
})
