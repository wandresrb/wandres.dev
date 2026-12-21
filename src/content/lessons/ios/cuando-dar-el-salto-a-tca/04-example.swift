@Test func guardarActivaYDesactivaElIndicador() async {
  let store = await TestStore(initialState: Editor.State()) { Editor() }
  await store.send(.tituloCambio("Nota")) { $0.titulo = "Nota" }
  await store.send(.guardarTocado) { $0.guardando = true }
  await store.receive(\.guardadoTermino) { $0.guardando = false }
}
