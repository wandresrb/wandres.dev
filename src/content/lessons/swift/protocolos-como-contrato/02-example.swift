protocol Sensor {
    var identificador: String { get }        // propiedad de solo lectura
    var lectura: Double { get set }          // propiedad legible y escribible
    static var unidad: String { get }        // requisito de tipo, no de instancia
    init(identificador: String)              // requisito de inicializador
    func calibrar() throws                   // metodo que puede lanzar
    mutating func reiniciar()                // permite mutar un value type
}
