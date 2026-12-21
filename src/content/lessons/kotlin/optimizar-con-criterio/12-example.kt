// Frontera publica idiomatica, interior optimizado y encapsulado
fun estadisticas(muestras: List<Double>): Resumen {
    val datos = muestras.toDoubleArray()
    var suma = 0.0
    var maximo = Double.NEGATIVE_INFINITY
    for (v in datos) { suma += v; if (v > maximo) maximo = v }
    return Resumen(media = suma / datos.size, maximo = maximo)
}
