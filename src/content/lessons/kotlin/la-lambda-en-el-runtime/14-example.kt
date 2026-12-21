// Tres asignaciones por invocacion: la lambda, el envoltorio y el boxing por vuelta
fun acumularCaro(datos: List<Int>, procesar: (Int) -> Unit) {
    var total = 0
    datos.forEach { valor -> total += valor; procesar(valor) }
}

// Cero asignaciones: el acumulador viaja por la pila y fold es inline
fun acumularBarato(datos: List<Int>): Int = datos.fold(0) { acc, valor -> acc + valor }
