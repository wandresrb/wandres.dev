// El drenaje de la cola se prueba sin red usando un transporte falso
protocol Transporte { func subir(_ lote: [CambioPendiente]) async throws }

final class TransporteInestable: Transporte {
    var guion: [Result<Void, CKError>] = []
    func subir(_ lote: [CambioPendiente]) async throws {
        guard !guion.isEmpty else { return }
        if case .failure(let e) = guion.removeFirst() { throw e }
    }
}

@Test func laColaSobreviveAlFalloYNoDuplica() async throws {
    let transporte = TransporteInestable()
    transporte.guion = [.failure(CKError(.networkUnavailable)), .success(())]
    let motor = MotorDeSincronizacion(transporte: transporte, reloj: RelojFalso())
    try await motor.drenar()
    try await motor.drenar()
    #expect(motor.pendientes.isEmpty)
    #expect(transporte.subidasUnicasPorIdentidad == 1)
}
