@Test
fun `ninguna secuencia de intents deja cargando y error a la vez`() {
    repeat(1_000) {
        val traza = generarIntentsAleatorios(longitud = 20)
        val estados = traza.runningFold(CarritoState()) { acc, i -> reducir(acc, i) }
        estados.forEach { estado ->
            assertFalse(estado.cargando && estado.error != null, "traza: $traza")
        }
    }
}
