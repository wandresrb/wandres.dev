import MetricKit

final class RecolectorDeMetricas: NSObject, MXMetricManagerSubscriber {
    static let compartido = RecolectorDeMetricas()

    func activar() {
        MXMetricManager.shared.add(self)
    }

    func didReceive(_ payloads: [MXMetricPayload]) {
        for carga in payloads {
            // Primero persistir en crudo, despues ya se transformara
            almacen.guardar(carga.jsonRepresentation(),
                            nombre: "metricas-\(carga.timeStampEnd.timeIntervalSince1970)")
        }
        colaDeEnvio.intentarVaciar()
    }

    func didReceive(_ payloads: [MXDiagnosticPayload]) {
        for diagnostico in payloads {
            almacen.guardar(diagnostico.jsonRepresentation(),
                            nombre: "diagnostico-\(diagnostico.timeStampEnd.timeIntervalSince1970)")
        }
    }
}
