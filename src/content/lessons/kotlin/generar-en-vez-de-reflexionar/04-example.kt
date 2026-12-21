// Lo que el usuario escribe
@Serializable
data class Pedido(val id: Long, val cliente: String, val total: Double = 0.0)

// Lo que el mecanismo genera, en esencia: un descriptor con los nombres y los
// tipos ya resueltos, y una escritura campo a campo con acceso directo
private object PedidoSerializador {
    val descriptor = descriptorDe("Pedido", "id" to LARGO, "cliente" to CADENA, "total" to REAL)

    fun escribir(salida: Salida, v: Pedido) {
        salida.escribirLargo(0, v.id)
        salida.escribirCadena(1, v.cliente)
        salida.escribirReal(2, v.total)
    }
}
