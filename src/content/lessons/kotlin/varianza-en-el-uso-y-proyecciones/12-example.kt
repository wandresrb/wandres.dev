class Registro {
    private val cajas = mutableListOf<MutableList<*>>()

    fun anotar(caja: MutableList<*>) { cajas.add(caja) }
    fun total(): Int = cajas.sumOf { it.size }
    // fun contaminar() { cajas.first().add(0) }   // imposible, y menos mal
}
