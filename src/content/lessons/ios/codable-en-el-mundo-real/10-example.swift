struct ListaTolerante<Elemento: Decodable>: Decodable {
    let valores: [Elemento]
    private struct Fallo: Decodable {}

    init(from decoder: Decoder) throws {
        var c = try decoder.unkeyedContainer()
        var acumulado: [Elemento] = []
        while !c.isAtEnd {
            if let valor = try? c.decode(Elemento.self) { acumulado.append(valor) }
            else { _ = try? c.decode(Fallo.self) }   // consume y sigue
        }
        valores = acumulado
    }
}
