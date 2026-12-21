import kotlin.test.*

class PedidoTest {
    @Test
    fun aceptaUnPedidoValido() {
        val resultado = procesar(Pedido(unidades = 3))
        val exito = assertIs<Resultado.Exito>(resultado)  // devuelve el tipo estrecho
        assertEquals(3, exito.confirmadas)
    }

    @Test
    fun rechazaCantidadesNegativas() {
        assertFailsWith<IllegalArgumentException> { Pedido(unidades = -1) }
    }
}
