@Immutable
data class TareasState(
    val borrador: String = "",
    val contenido: Contenido = Contenido.Cargando,
) {
    // Estado derivado: se calcula al vuelo, no se almacena ni se duplica
    val puedeAnadir: Boolean get() = borrador.isNotBlank()
}
