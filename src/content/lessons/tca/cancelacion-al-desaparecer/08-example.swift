@Test
func elDetalleNoDejaNadaVivo() async {
  let clock = TestClock()
  let store = TestStore(initialState: Padre.State()) {
    Padre()
  } withDependencies: { $0.continuousClock = clock }

  await store.send(.abrirDetalle) { $0.detalle = Detalle.State() }
  await store.send(.detalle(.presented(.alAparecer)))
  await clock.advance(by: .seconds(1))
  await store.receive(\.detalle.presented.tic) { $0.detalle?.segundos = 1 }
  await store.send(.cerrarDetalle) { $0.detalle = nil }   // aqui muere el reloj
}
