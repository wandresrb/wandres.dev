import Distributed

distributed actor Termostato {
    typealias ActorSystem = ClusterSystem

    private var objetivo: Double = 21.0
    private var historial: [Double] = []

    distributed func ajustar(a grados: Double) {
        historial.append(objetivo)
        objetivo = grados
    }

    distributed var lectura: Double { objetivo }

    // Sin `distributed`: solo alcanzable si la instancia es local
    func compactarHistorial() { historial = Array(historial.suffix(50)) }
}
