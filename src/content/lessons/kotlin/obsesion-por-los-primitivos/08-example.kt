data class Centimos(val valor: Long)

fun total(lineas: List<Centimos>): Centimos =
    Centimos(lineas.sumOf { it.valor })     // abrir, operar, volver a envolver
