val potencias = generateSequence(1L) { it * 2 }          // infinita
val primeras = potencias.take(20).toList()

val fibonacci = generateSequence(0L to 1L) { (a, b) -> b to (a + b) }
    .map { it.first }

fun contarErrores(ruta: Path): Int = ruta.toFile().useLines { lineas ->
    lineas.filter { "ERROR" in it }.count()   // el fichero no cabe en memoria
}
