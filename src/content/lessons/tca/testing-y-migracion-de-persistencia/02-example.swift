@Test
func laBandejaCargaLosBorradoresGuardados() async {
  @Shared(.borradores) var borradores = []
  $borradores.withLock { $0 = [Borrador(id: UUID(0), texto: "sin terminar")] }

  let store = TestStore(initialState: Bandeja.State()) { Bandeja() }

  await store.send(.borradorDescartado(UUID(0))) {
    $0.$borradores.withLock { $0 = [] }
  }
}
