class Documento(val texto: String) {
    val indice: Map<String, Int> by lazy {          // caro, se calcula una sola vez
        texto.split(" ").withIndex().associate { (i, palabra) -> palabra to i }
    }
}
