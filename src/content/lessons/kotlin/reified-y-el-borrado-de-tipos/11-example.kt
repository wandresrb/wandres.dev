inline fun <reified T> deserializar(json: String): T =
    analizador.leer(json, T::class.java)

val usuario: Usuario = deserializar(texto)          // el tipo se infiere del destino
val pedidos = deserializar<List<Pedido>>(otroTexto) // o se escribe explicito
