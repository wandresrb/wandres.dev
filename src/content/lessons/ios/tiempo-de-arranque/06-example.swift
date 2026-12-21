import MetricKit

final class ReceptorDeMetricas: NSObject, MXMetricManagerSubscriber {
    func didReceive(_ payloads: [MXMetricPayload]) {
        for carga in payloads {
            guard let lanzamiento = carga.applicationLaunchMetrics else { continue }
            // Histogramas de arranque en frio y de reanudacion, listos para enviar
            let frio = lanzamiento.histogrammedTimeToFirstDraw
            enviarAlBackend(frio.bucketEnumerator)
        }
    }
}
