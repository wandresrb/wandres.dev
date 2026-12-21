private val ventana = 5.minutes

override suspend fun refrescarSiHaceFalta(categoria: CategoriaId): Result<Unit> {
    val ultima = dao.ultimaSincronizacion(categoria.valor) ?: 0L
    val vencida = reloj.ahora() - ultima > ventana.inWholeMilliseconds
    return if (vencida) refrescar(categoria) else Result.success(Unit)
}
