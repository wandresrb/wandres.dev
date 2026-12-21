func testDecodificaRespuestaReal() throws {
  let datos = try Data(contentsOf: .muestra("articulos_pagina_1.json"))
  let articulos = try JSONDecoder().decode([Articulo].self, from: datos)
  XCTAssertEqual(articulos.count, 20)
  XCTAssertEqual(articulos.first?.titulo, "Composicion")
}
