await store.send(\.destino.detalle.editarPulsado) {
  $0.destino?.detalle?.destino = .editar(Editor.State(borrador: .prueba))
}
await store.send(\.destino.detalle.destino.editar.delegate.guardado, articuloEditado)
await store.receive(\.destino.detalle.delegate.articuloActualizado)
