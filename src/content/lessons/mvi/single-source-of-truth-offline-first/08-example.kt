override suspend fun marcarFavorito(id: ProductoId, favorito: Boolean): Result<Unit> {
    dao.actualizarFavorito(id.valor, favorito, pendiente = true)
    return runCatching {
        api.favorito(id.valor, favorito)
        dao.marcarSincronizado(id.valor)
    }.onFailure {
        dao.actualizarFavorito(id.valor, !favorito, pendiente = false)
    }.mapError()
}
