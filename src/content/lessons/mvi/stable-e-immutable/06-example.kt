// Sin anotaciones y perfectamente estable: el conjunto de subtipos es cerrado.
sealed interface EstadoCarga {
    data object Inicial : EstadoCarga
    data object Cargando : EstadoCarga
    data class Error(val mensaje: String) : EstadoCarga
}
