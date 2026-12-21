fun repetir(veces: Int, accion: (Int) -> Unit) {
    for (i in 0 until veces) accion(i)
}

fun uso(nombres: List<String>) {
    var total = 0
    repetir(nombres.size) { i -> total += nombres[i].length }
}
