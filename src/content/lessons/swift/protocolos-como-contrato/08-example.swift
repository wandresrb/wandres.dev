extension String: Sensor {
    var identificador: String { self }
    var lectura: Double {
        get { Double(count) }
        set { }
    }
    static var unidad: String { "caracteres" }
    init(identificador: String) { self = identificador }
    func calibrar() throws { }
    mutating func reiniciar() { self = "" }
}
