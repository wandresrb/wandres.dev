// El mundo de antes: un protocolo, un mock a mano y una espera real
protocol ClienteAPI { func cargar() async throws -> [Item] }

final class ClienteAPIMock: ClienteAPI {
  var resultado: [Item] = []
  func cargar() async throws -> [Item] { resultado }
}

func testCarga() {
  let mock = ClienteAPIMock()
  mock.resultado = [.demo]
  let vm = ListaViewModel(cliente: mock)
  let esperada = expectation(description: "carga")
  vm.onCargado = { esperada.fulfill() }
  vm.aparecer()
  wait(for: [esperada], timeout: 1.0)   // espera real: fuente de intermitencia
  XCTAssertEqual(vm.items, [.demo])
}
