class ObservadorDePostura(private val actividad: ComponentActivity) {
    val postura = WindowInfoTracker.getOrCreate(actividad)
        .windowLayoutInfo(actividad)
        .map { info ->
            val plegado = info.displayFeatures.filterIsInstance<FoldingFeature>().firstOrNull()
            when {
                plegado == null -> Postura.Plana
                !plegado.isSeparating -> Postura.Plana
                plegado.orientation == FoldingFeature.Orientation.HORIZONTAL -> Postura.Mesa(plegado.bounds)
                else -> Postura.Libro(plegado.bounds)
            }
        }
}
