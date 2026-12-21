extension Pedido.State {
  var puedeConfirmarse: Bool { !lineas.isEmpty && direccion != nil }
}
