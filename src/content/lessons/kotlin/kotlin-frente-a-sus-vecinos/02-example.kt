// Cancelacion estructurada: si algo falla, se cancela lo demas y nadie queda vivo.
suspend fun panel(id: Id): Panel = coroutineScope {
    val perfil = async { servicioPerfil.cargar(id) }
    val pedidos = async { servicioPedidos.recientes(id) }
    Panel(perfil.await(), pedidos.await())
}
