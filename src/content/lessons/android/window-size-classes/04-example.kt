// Fuera de la composicion, la fuente correcta es el calculador de metricas de ventana
val metricas = WindowMetricsCalculator.getOrCreate()
    .computeCurrentWindowMetrics(actividad)          // el rectangulo de ahora mismo

val anchoDp = metricas.bounds.width() / recursos.displayMetrics.density
