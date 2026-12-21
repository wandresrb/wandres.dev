import Testing

@Test func laSumaFunciona() {
    let resultado = 2 + 3
    #expect(resultado == 5)
}

@Test func elFiltroDejaSoloPendientes() {
    let modelo = BibliotecaModel()
    modelo.libros = [Libro(titulo: "A", leido: true),
                     Libro(titulo: "B", leido: false)]
    #expect(modelo.pendientes.count == 1)
    #expect(modelo.pendientes.first?.titulo == "B")
}
