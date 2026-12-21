import MetricKit

func didReceive(_ payloads: [MXMetricPayload]) {
    for carga in payloads {
        guard let animacion = carga.animationMetrics else { continue }
        // Porcentaje de tiempo de desplazamiento con tirones, agregado por dia
        registrar(razon: animacion.scrollHitchTimeRatio)
    }
}
