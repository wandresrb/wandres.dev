class Almacen<out T>(private val elementos: MutableList<@UnsafeVariance T>) {
    fun leer(indice: Int): T = elementos[indice]
    private fun anotar(valor: T) { elementos.add(valor) }   // privado: permitido
}
