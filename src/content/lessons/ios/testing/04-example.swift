@Test func elPrimerLibroTieneTitulo() throws {
    let modelo = BibliotecaModel()
    modelo.libros = [Libro(titulo: "Swift", leido: false)]
    let primero = try #require(modelo.libros.first)   // falla si es nil
    #expect(primero.titulo == "Swift")
}
