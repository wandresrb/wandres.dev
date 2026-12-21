interface TablaDeTarifas {
    fun para(peso: Int): Int
}

class TarifasFalsas(private val precios: Map<Int, Int> = emptyMap()) : TablaDeTarifas {
    var consultas = 0
        private set

    override fun para(peso: Int): Int {
        consultas++
        return precios[peso] ?: (peso * 10)
    }
}

@Test
fun anadeLaComisionFija() {
    val tarifas = TarifasFalsas(mapOf(5 to 1_000))
    assertEquals(1_250, CalculadoraDeEnvio(tarifas).coste(5))
    assertEquals(1, tarifas.consultas)
}
