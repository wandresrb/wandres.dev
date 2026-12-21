// Duplicado: dos fuentes para un mismo hecho, sincronizadas a mano
data class MalCarrito(val lineas: List<Linea>, val total: Long, val vacio: Boolean)

// Derivado: una sola fuente y propiedades calculadas que no pueden mentir
data class BienCarrito(val lineas: List<Linea>) {
    val total: Long get() = lineas.sumOf { it.importe }
    val vacio: Boolean get() = lineas.isEmpty()
}
