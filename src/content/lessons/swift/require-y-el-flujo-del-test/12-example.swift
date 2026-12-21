@Test func elAnalizadorRechazaEntradasCorruptas() throws {
    switch Analizador.procesar(entradaCorrupta) {
    case .error(let e):
        #expect(e.codigo == .formatoInvalido)
    case .exito:
        Issue.record("el analizador aceptó una entrada que debía rechazar")
    }
}
