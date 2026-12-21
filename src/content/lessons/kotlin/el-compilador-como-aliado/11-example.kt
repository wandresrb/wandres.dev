// version que el analisis apenas puede seguir
fun procesar(p: Pedido?): String {
    if (p != null) {
        if (p.lineas.isNotEmpty()) {
            return p.referencia ?: "sin referencia"
        }
    }
    return "vacio"
}

// version que el analisis atraviesa de arriba abajo
fun procesarClaro(p: Pedido?): String {
    val pedido = p ?: return "vacio"
    if (pedido.lineas.isEmpty()) return "vacio"
    return pedido.referencia ?: "sin referencia"
}
