@Transaction
suspend fun reemplazarCategoria(categoria: String, nuevos: List<ProductoEntity>) {
    borrarPorCategoria(categoria)
    insertar(nuevos)
}
