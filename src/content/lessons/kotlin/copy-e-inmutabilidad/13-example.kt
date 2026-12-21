// Caro: una instancia nueva por elemento
val total = lineas.fold(Resumen()) { acc, l -> acc.copy(suma = acc.suma + l.importe) }

// Barato: mutacion local, resultado inmutable
fun resumir(lineas: List<Linea>): Resumen {
    var suma = 0L
    for (l in lineas) suma += l.importe
    return Resumen(suma)
}
