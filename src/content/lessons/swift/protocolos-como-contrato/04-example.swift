struct Termometro: Sensor {
    let identificador: String
    var lectura: Double = 0
    static let unidad = "C"

    init(identificador: String) {
        self.identificador = identificador
    }

    func calibrar() throws { /* ajuste del offset */ }
    mutating func reiniciar() { lectura = 0 }
}
