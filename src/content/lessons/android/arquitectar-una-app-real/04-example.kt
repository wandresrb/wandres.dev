@Entity(
    tableName = "pedido",
    primaryKeys = ["cuentaId", "id"],
    indices = [Index("cuentaId")],
)
data class PedidoEntity(
    val cuentaId: String,
    val id: String,
    val actualizadoEn: Long,
    val pendienteDeEnvio: Boolean,
)
