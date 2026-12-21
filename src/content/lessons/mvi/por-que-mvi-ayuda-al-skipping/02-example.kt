data class BandejaState(
    val cargando: Boolean = false,
    val mensajes: ImmutableList<Mensaje> = persistentListOf(),
    val seleccion: Seleccion = Seleccion.Ninguna,
)

sealed interface Seleccion {
    data object Ninguna : Seleccion
    data class Uno(val id: Long) : Seleccion
}
