class PedidoRepository(
    private val dao: PedidoDao,
    private val api: PedidoApi,
) {
    fun observar(id: String): Flow<Pedido> = dao.observar(id)

    suspend fun refrescar(id: String): Result<Unit> = runCatching {
        dao.insertar(api.obtener(id).aEntidad())
    }
}
