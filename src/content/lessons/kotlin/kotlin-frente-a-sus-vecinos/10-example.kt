// Kotlin: el tipo se comprueba, los campos se leen despues.
fun resumir(e: Evento): String = when (e) {
    is Compra -> if (e.importe > 1000) "compra grande" else "compra"
    is Devolucion -> "devolucion de ${e.pedido.identificador}"
}
