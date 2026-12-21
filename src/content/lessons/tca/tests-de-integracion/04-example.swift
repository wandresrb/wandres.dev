@Test
func editarUnaFichaSeReflejaEnLaLista() async {
  let ficha = Ficha.demo
  let store = TestStore(initialState: Lista.State(fichas: [ficha])) {
    Lista()
  } withDependencies: {
    $0.almacen.guardar = { _ in }
    $0.uuid = .incrementing
  }
  store.exhaustivity = .off

  await store.send(\.view.fichaPulsada, ficha.id)
  await store.send(\.destination.presented.detalle.tituloEscrito, "Revisado")
  await store.send(\.destination.presented.detalle.guardarPulsado)
  await store.receive(\.destination.presented.detalle.delegate.guardado)

  store.assert {
    $0.destination = nil
    $0.fichas[id: ficha.id]?.titulo = "Revisado"
  }
}
