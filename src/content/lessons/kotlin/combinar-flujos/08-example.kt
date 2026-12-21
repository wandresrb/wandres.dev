sealed interface Suceso
data class Pulsado(val id: String) : Suceso
data class Recibido(val carga: ByteArray) : Suceso

val todos: Flow<Suceso> = merge(
    pulsaciones.map(::Pulsado),
    entrantes.map(::Recibido),
)
