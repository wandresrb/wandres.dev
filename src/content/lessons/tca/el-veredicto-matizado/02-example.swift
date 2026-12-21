@Test func confirmarDosVeces_noProduceUnSegundoCobro() async {
  let store = TestStore(initialState: Pago.State(enCurso: true)) { Pago() }
  await store.send(.confirmarPulsado)  // no cambia el estado y no devuelve efecto
  await store.finish()                 // y no queda ningun efecto vivo al terminar
}
