data class Sesion(val id: String) {
    var ultimoAcceso: Long = 0L     // fuera de equals y de hashCode
}

Sesion("a").also { it.ultimoAcceso = 1 } == Sesion("a")   // true
