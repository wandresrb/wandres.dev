const inicial = useCarrito.getInitialState()

afterEach(() => {
  useCarrito.setState(inicial, true)   // reemplazo total: vuelve al punto cero
})
