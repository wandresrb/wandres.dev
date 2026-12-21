import MetricKit

func didReceive(_ payloads: [MXMetricPayload]) {
    for carga in payloads {
        registrar(cpu: carga.cpuMetrics?.cumulativeCPUTime)
        registrar(red: carga.networkTransferMetrics?.cumulativeCellularUpload)
        registrar(ubicacion: carga.locationActivityMetrics?.cumulativeBestAccuracyTime)
    }
}
