object OrdenNatural : Comparator<String> {
    override fun compare(a: String, b: String) = a.compareTo(b)
}

class Indice {
    object Vacio                                   // clase anidada estatica
}

val comparadores: List<Comparator<String>> = listOf(OrdenNatural)
