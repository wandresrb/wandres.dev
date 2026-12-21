struct PoliticaReintento {
    var maxIntentos = 3
    var baseSegundos: Double = 0.5
    var topeSegundos: Double = 8

    func espera(intento: Int, sugerida: TimeInterval?) -> Duration {
        if let sugerida { return .seconds(min(sugerida, topeSegundos)) }
        let exponencial = min(baseSegundos * pow(2, Double(intento)), topeSegundos)
        let conJitter = Double.random(in: (exponencial / 2)...exponencial)  // jitter completo
        return .seconds(conJitter)
    }
}

func conReintento<T>(_ p: PoliticaReintento, operacion: () async throws -> T) async throws -> T {
    var intento = 0
    while true {
        do { return try await operacion() }
        catch let error as ErrorRed where error.esTransitorio && intento < p.maxIntentos {
            var sugerida: TimeInterval? = nil
            if case .servidor(_, let tras) = error { sugerida = tras }
            try await Task.sleep(for: p.espera(intento: intento, sugerida: sugerida))
            intento += 1
        }
    }
}
