@JsExport
class Carrito {
    private val lineas = mutableListOf<Linea>()
    fun anadir(sku: String, cantidad: Int) { /* ... */ }
    fun total(): Double = lineas.sumOf { it.importe }
}

@JsExport
@JvmInline
value class Correo(val direccion: String) {
    init { require(direccion.contains("@")) { "Correo invalido" } }
}
