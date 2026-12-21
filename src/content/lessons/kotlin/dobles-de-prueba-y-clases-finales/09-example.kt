class CalculadoraDeEnvio(private val tarifaDe: (Int) -> Int) {
    fun coste(peso: Int): Int = tarifaDe(peso) + 250
}

@Test
fun usaLaTarifaRecibida() =
    assertEquals(1_250, CalculadoraDeEnvio { 1_000 }.coste(5))
