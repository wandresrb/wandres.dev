// Caso legitimo: el tipo llega de un complemento que no existia al compilar
fun cargarComplemento(nombre: String): Complemento {
    val k = Class.forName(nombre).kotlin
    require(k.isSubclassOf(Complemento::class)) { "tipo no compatible" }
    return k.createInstance() as Complemento
}
