// Simulador de carga en depuracion: no esperes veinticuatro horas para probar
#if DEBUG
MXMetricManager.shared.add(RecolectorDeMetricas.compartido)
// En Xcode: menu Debug, opcion Simulate MetricKit Payloads
#endif
