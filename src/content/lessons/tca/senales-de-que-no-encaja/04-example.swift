@Observable
@MainActor
final class DetalleModelo {
  private(set) var estado: Carga<Pedido> = .inicial   // el estado, modelado como valor
  @ObservationIgnored @Dependency(\.pedidos) var pedidos

  func aparecio() async {
    estado = .cargando
    estado = await Result { try await pedidos.detalle(id) }.aCarga()
  }
}
