// Atribucion de jank en produccion con etiquetas de estado
val estadisticas = JankStats.createAndTrack(window) { frame ->
    if (frame.isJank) {
        Telemetria.registrarJank(
            duracionNanos = frame.frameDurationUiNanos,
            estados = frame.states.associate { it.key to it.value },
        )
    }
}

// Etiquetar el estado para poder atribuir despues
PerformanceMetricsState.getHolderForHierarchy(vistaRaiz)
    .state?.putState("pantalla", "detalle_producto")
