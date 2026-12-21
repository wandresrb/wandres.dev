enum SensorSimulado: Sensor {
    case constante(String)

    var identificador: String {
        if case .constante(let id) = self { return id }
        return "desconocido"
    }
    var lectura: Double {
        get { 21.5 }
        set { }
    }
    static let unidad = "C"
    init(identificador: String) { self = .constante(identificador) }
    func calibrar() throws { }
    mutating func reiniciar() { }
}
