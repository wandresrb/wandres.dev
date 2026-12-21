final class Bandeja { var items: [String] = [] }   // clase mutable, no Sendable

actor Buzon {
    private var recibidos: [String] = []   // protegido por el actor
    private let bandeja = Bandeja()        // el puntero es del actor,
                                           // el objeto apuntado no lo es

    func exportarBandeja() -> Bandeja { bandeja }   // error en modo estricto
}
