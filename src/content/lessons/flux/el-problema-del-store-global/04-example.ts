// Version conceptual de useSelector: notificar, ejecutar, comparar, decidir.
function useSelector(selector) {
  const store = useContext(ContextoRedux)
  const anterior = useRef(undefined)

  return useSyncExternalStore(
    store.subscribe,                    // React decide cuando comprobar
    () => {
      const nuevo = selector(store.getState())
      if (Object.is(nuevo, anterior.current)) return anterior.current
      anterior.current = nuevo          // solo aqui se dispara un render
      return nuevo
    },
  )
}
