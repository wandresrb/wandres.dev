// sin red: NoSuchElementException al leer una clave ausente
class Estricta(origen: Map<String, Any?>) {
    val host: String by origen
}

// con red: el valor por defecto se calcula a partir de la clave
class Tolerante(origen: Map<String, Any?>) {
    private val datos = origen.withDefault { clave -> "sin $clave" }
    val host: String by datos
}
