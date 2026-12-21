// Ajuste por hook: forzar el chequeo siempre, no solo en la primera llamada.
const datos = useSelector(selectAlgo, { devModeChecks: { stabilityCheck: 'always' } })

// Ajuste global al crear el store.
const store = configureStore({
  reducer,
  // los chequeos de selectores viven en el contexto de desarrollo y no
  // afectan al build de produccion, donde se eliminan por completo
})
