sealed interface ModoUbicacion {
    data object Completo : ModoUbicacion
    data object SoloEnUso : ModoUbicacion
    data object Aproximado : ModoUbicacion
    data object Manual : ModoUbicacion
}

fun politica(modo: ModoUbicacion): Politica = when (modo) {
    ModoUbicacion.Completo -> Politica(zonas = true, seguimiento = true, precision = ALTA)
    ModoUbicacion.SoloEnUso -> Politica(zonas = false, seguimiento = true, precision = MEDIA)
    ModoUbicacion.Aproximado -> Politica(zonas = false, seguimiento = false, precision = BAJA)
    ModoUbicacion.Manual -> Politica(zonas = false, seguimiento = false, precision = NINGUNA)
}
