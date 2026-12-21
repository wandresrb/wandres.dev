struct IndiceParticionado: Sendable {
    private let particiones: [Indice2]

    init(grado: Int = ProcessInfo.processInfo.activeProcessorCount) {
        particiones = (0..<grado).map { _ in Indice2() }
    }

    private func particion(para clave: String) -> Indice2 {
        particiones[abs(clave.hashValue) % particiones.count]
    }

    func registrar(_ clave: String, _ pos: Int) async {
        await particion(para: clave).fusionar([(clave, pos)])
    }
}
