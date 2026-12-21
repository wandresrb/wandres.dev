sealed class Respuesta {
    data class Exito(val datos: List<Item>) : Respuesta()
    data class Fallo(val codigo: Int) : Respuesta()
    object Vacia : Respuesta()
}

val texto = when (r) {
    is Respuesta.Exito -> "${r.datos.size} elementos"
    is Respuesta.Fallo -> "error ${r.codigo}"
    Respuesta.Vacia    -> "sin datos"
}
