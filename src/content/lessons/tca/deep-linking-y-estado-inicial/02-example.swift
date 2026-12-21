extension Tienda.State {
  static func camino(desde url: URL) -> StackState<Tienda.Camino.State> {
    guard let partes = URLComponents(url: url, resolvingAgainstBaseURL: false) else {
      return StackState()
    }
    switch partes.path.split(separator: "/").map(String.init) {
    case ["producto", let pid]:
      return StackState([.producto(Producto.State(id: pid))])
    case ["producto", let pid, "resena", let rid]:
      return StackState([
        .producto(Producto.State(id: pid)),
        .resena(Resena.State(id: rid)),
      ])
    default:
      return StackState()
    }
  }
}
