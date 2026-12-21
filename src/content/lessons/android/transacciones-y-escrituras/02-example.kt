@Dao
interface PedidoDao {

    @Insert
    suspend fun insertarPedido(pedido: Pedido): Long

    @Insert
    suspend fun insertarLineas(lineas: List<LineaPedido>)

    @Query("UPDATE stock SET unidades = unidades - :n WHERE producto_id = :id")
    suspend fun descontar(id: Long, n: Int)

    @Transaction
    suspend fun registrar(pedido: Pedido, lineas: List<LineaPedido>) {
        val id = insertarPedido(pedido)
        insertarLineas(lineas.map { it.copy(pedidoId = id) })
        lineas.forEach { descontar(it.productoId, it.unidades) }
    }
}
