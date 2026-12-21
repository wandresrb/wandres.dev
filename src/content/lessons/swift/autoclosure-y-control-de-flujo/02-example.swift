func registrar(_ mensaje: @autoclosure () -> String, si condicion: Bool) {
  guard condicion else { return }
  print(mensaje())
}

registrar(construirInformeCostoso(), si: nivelDeDetalle == .completo)
