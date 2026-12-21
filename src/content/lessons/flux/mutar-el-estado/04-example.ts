// Ajustar el guardia en lugar de apagarlo cuando el estado es grande.
const store = configureStore({
  reducer,
  middleware: (getDefault) =>
    getDefault({
      immutableCheck: { ignoredPaths: ['mapa.tiles'], warnAfter: 64 },
      serializableCheck: { ignoredPaths: ['carga.archivo'] },
    }),
})

// Prueba generica: un slice no puede tocar el estado que recibe.
it('no muta el estado anterior', () => {
  const anterior = estadoInicial
  const copia = structuredClone(anterior)
  reducer(anterior, articuloAgregado({ id: 'a' }))
  expect(anterior).toEqual(copia)
})
