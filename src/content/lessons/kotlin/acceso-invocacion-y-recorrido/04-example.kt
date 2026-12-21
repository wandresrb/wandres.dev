class Regla(val nombre: String, private val test: (String) -> Boolean) {
    operator fun invoke(entrada: String): Boolean = test(entrada)
}

val noVacia = Regla("no vacia") { it.isNotBlank() }
val valido = noVacia("hola")        // noVacia.invoke("hola")
