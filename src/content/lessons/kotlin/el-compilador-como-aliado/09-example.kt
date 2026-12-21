sealed interface Resultado {
    data class Exito(val valor: String) : Resultado
    data class Fallo(val causa: String) : Resultado
}

fun describir(r: Resultado): String = when (r) {
    is Exito -> r.valor           // sin repetir el nombre de la interfaz
    is Fallo -> "error " + r.causa
}
