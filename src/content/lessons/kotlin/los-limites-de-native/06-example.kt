fun main(args: Array<String>) {
    val n = args.firstOrNull()?.toIntOrNull() ?: 1
    // Medir desde fuera: el arranque forma parte del coste real del proceso.
    val marca = kotlin.system.getTimeNanos()
    val resultado = (0 until n).sumOf { trabajo(it) }
    println("$resultado en ${(kotlin.system.getTimeNanos() - marca) / 1_000_000} ms internos")
}
