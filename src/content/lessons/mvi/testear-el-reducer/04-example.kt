private data class Caso(
    val nombre: String,
    val inicial: CarritoState,
    val intent: CarritoIntent,
    val esperado: CarritoState,
)

private val casos = listOf(
    Caso("cero unidades elimina la linea", conUnaLinea(1), cambiar("a", 0), vacio()),
    Caso("supera el stock y se topa", conUnaLinea(1), cambiar("a", 99), conUnaLinea(10)),
    Caso("negativo se ignora", conUnaLinea(2), cambiar("a", -1), conUnaLinea(2)),
)

@Test
fun `tabla de transiciones del carrito`() {
    casos.forEach { caso ->
        assertEquals(caso.esperado, reducir(caso.inicial, caso.intent), caso.nombre)
    }
}
