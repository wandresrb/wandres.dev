@Entity(tableName = "producto")
data class ProductoEntity(
    @PrimaryKey val id: String,
    val nombre: String,
    val precioCentimos: Long,
    val categoria: String,
    val actualizadoEn: Long,
)

fun ProductoEntity.aDominio() = Producto(
    id = ProductoId(id),
    nombre = nombre,
    precio = Dinero(precioCentimos),
    categoria = CategoriaId(categoria),
)
