struct Porcentaje {
    let valor: Double
    init?(_ crudo: Double) {
        guard (0...100).contains(crudo) else { return nil }
        valor = crudo
    }
}
