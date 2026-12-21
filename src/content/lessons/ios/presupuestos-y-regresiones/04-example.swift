import MetricKit

final class Vigilante: NSObject, MXMetricManagerSubscriber {
    func didReceive(_ payloads: [MXMetricPayload]) {
        for carga in payloads {
            let version = carga.latestApplicationVersion
            enviar(metricas: carga, etiquetadasCon: version)
        }
    }

    func didReceive(_ payloads: [MXDiagnosticPayload]) {
        for carga in payloads {
            carga.crashDiagnostics?.forEach(enviar)
            carga.hangDiagnostics?.forEach(enviar)   // respuesta bloqueada del hilo principal
        }
    }
}
