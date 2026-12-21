@JvmName("filtrarTextos")
fun List<String>.filtrar(): List<String> = filter { it.isNotBlank() }

@JvmName("filtrarNumeros")
fun List<Int>.filtrar(): List<Int> = filter { it != 0 }
