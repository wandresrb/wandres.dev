// Exhaustividad barata: cada frontera es una fila mas en la tabla.
@ParameterizedTest
@MethodSource("fronterasDelDescuento")
fun `el descuento respeta sus limites`(caso: Caso) {
    assertEquals(caso.esperado, reducir(caso.inicial, caso.intent))
}

// Representatividad cara: un guion por flujo asincrono relevante, no por frontera.
@Test
fun `dos reintentos seguidos no dejan dos cargas activas`() = runTest {
    // Aqui se paga tiempo, dobles y control de dispatcher: elige pocos casos y buenos.
}
