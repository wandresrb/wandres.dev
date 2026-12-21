internal fun ProductoDto.aDominioONulo(): Producto? {
    val id = id?.takeIf { it.isNotBlank() } ?: return null
    val nombre = nombre?.takeIf { it.isNotBlank() } ?: return null
    val precio = precioCentimos?.takeIf { it >= 0 } ?: return null
    return Producto(
        id = ProductoId(id),
        nombre = nombre,
        precio = Dinero(precio),
        categoria = CategoriaId(categoria ?: "sin-categoria"),
    )
}
