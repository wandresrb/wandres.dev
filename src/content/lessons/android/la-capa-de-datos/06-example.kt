@Serializable
data class ArticuloDto(val id: String, val nombre: String?, val precio_centimos: Long?)

@Entity(tableName = "articulos")
data class ArticuloEntity(@PrimaryKey val id: String, val nombre: String, val precioCentimos: Long)

data class Articulo(val id: ArticuloId, val nombre: String, val precio: Dinero)
