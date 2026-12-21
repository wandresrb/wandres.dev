// El antipatron: el test paga la latencia del reducer
func testBusqueda() async throws {
  store.send(.consultaCambiada("swift"))
  try await Task.sleep(for: .milliseconds(350))
  XCTAssertEqual(store.state.resultados, [.demo])
}
