@Test
func altaDeItemDesdeElFormulario() async {
  let store = await TestStore(initialState: Inventario.State()) {
    Inventario()
  } withDependencies: {
    $0.uuid = .incrementing
  }

  await store.send(.anadirTocado) {
    $0.destino = .anadir(FormularioItem.State(item: Item(id: UUID(0))))
  }

  await store.send(.destino(.presented(.anadir(.set(\.item.nombre, "Tornillo"))))) {
    $0.destino?.anadir?.item.nombre = "Tornillo"
  }

  await store.send(.destino(.presented(.anadir(.guardarTocado))))

  await store.receive(\.destino.anadir.delegate.guardado) {
    $0.items.append(Item(id: UUID(0), nombre: "Tornillo"))
    $0.destino = nil
  }
}
