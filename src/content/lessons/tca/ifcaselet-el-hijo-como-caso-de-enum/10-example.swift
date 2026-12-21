await store.send(.direccion(.continuarTocado)) {
  $0 = .pago(Pago.State(direccion: direccionValida))
}
