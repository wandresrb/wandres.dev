protocol CargaDelegado: AnyObject {          // restringido a clases: obligatorio
    func termino(_ datos: Data)
}

final class Descargador {
    weak var delegado: CargaDelegado?        // el hijo NO posee al padre
}

final class Pantalla: CargaDelegado {
    private let descargador = Descargador()  // el padre SI posee al hijo
    init() { descargador.delegado = self }
    func termino(_ datos: Data) { }
}
