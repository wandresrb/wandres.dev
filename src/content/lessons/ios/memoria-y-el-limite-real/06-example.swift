import MetricKit

func didReceive(_ payloads: [MXMetricPayload]) {
    for carga in payloads {
        guard let memoria = carga.memoryMetrics else { continue }
        // Pico de la sesion y media ponderada, listos para vigilar por version
        registrar(pico: memoria.peakMemoryUsage, media: memoria.averageSuspendedMemory)
    }
}
