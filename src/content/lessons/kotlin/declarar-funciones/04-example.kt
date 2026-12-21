fun clasificar(n: Int): String = when {
    n < 0 -> "negativo"
    n == 0 -> "cero"
    n < 10 -> "digito"
    else -> "grande"
}

fun leerPuerto(txt: String): Int = try {
    txt.toInt()
} catch (e: NumberFormatException) {
    8080
}
