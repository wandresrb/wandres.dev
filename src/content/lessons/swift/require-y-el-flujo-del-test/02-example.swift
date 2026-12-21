@Test func elPedidoSeCierraCorrectamente() throws {
    let pedido = try #require(repositorio.buscar(id: 91))   // precondición
    #expect(pedido.estado == .cerrado)                      // verificación
    #expect(pedido.lineas.count == 3)                       // verificación
    #expect(pedido.total == 148)                            // verificación
}
