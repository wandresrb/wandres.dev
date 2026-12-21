class Documento(contenido: String) {
    @get:JvmName("getRawContent")
    val contenido: String = contenido
}
