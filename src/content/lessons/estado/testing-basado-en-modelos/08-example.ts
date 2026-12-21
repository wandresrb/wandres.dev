test('el sistema real coincide con el modelo en toda secuencia', () => {
  const comandos = [
    fc.integer({ min: 0, max: 20 }).map((i) => new QuitarLinea(i)),
    arbLinea.map((l) => new AnadirLinea(l)),
    fc.constant(new VaciarCarrito()),
  ]
  fc.assert(
    fc.property(fc.commands(comandos, { maxCommands: 30 }), (secuencia) => {
      fc.modelRun(() => ({ model: modeloVacio(), real: realVacio() }), secuencia)
    }),
    { numRuns: 500 },
  )
})
