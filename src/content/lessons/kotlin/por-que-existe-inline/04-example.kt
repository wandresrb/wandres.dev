inline fun repetir(veces: Int, accion: (Int) -> Unit) {
    for (i in 0 until veces) accion(i)
}

// Lo que acaba existiendo en el codigo generado de uso:
fun uso(nombres: List<String>) {
    var total = 0
    for (i in 0 until nombres.size) total += nombres[i].length
}
