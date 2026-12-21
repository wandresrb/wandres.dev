// Antes: nombre para el lector, ningún tipo nuevo.
typealias Transformador = (String) -> String

// Después: tipo real, con sitio para crecer.
fun interface Transformador {
    fun aplicar(entrada: String): String

    fun luego(otro: Transformador) =
        Transformador { otro.aplicar(aplicar(it)) }
}
