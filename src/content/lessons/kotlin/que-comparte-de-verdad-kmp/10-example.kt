// commonMain: nada de esto sabe qué plataforma lo ejecutará
class Carrito(private val lineas: List<Linea>) {
    val total: Long get() = lineas.sumOf { it.precio * it.unidades }
    fun conDescuento(porcentaje: Int): Carrito = TODO()
}
