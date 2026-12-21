data class Etiqueta(val nombre: String)          // igualdad y dispersión generadas

class Movil(var etiqueta: Etiqueta) {
    override fun equals(other: Any?) = other is Movil && other.etiqueta == etiqueta
    override fun hashCode() = etiqueta.hashCode()
}

val conjunto = hashSetOf(Movil(Etiqueta("a")))
conjunto.first().etiqueta = Etiqueta("b")        // el elemento queda inalcanzable
