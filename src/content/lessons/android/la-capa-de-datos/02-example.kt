class ArticuloRepositoryImpl(
    private val local: ArticuloLocalDataSource,
    private val remota: ArticuloRemoteDataSource,
) : ArticuloRepository {

    override fun observar(id: ArticuloId): Flow<Articulo> =
        local.observar(id).map { entidad -> entidad.aDominio() }

    override suspend fun refrescar(id: ArticuloId): Result<Unit> = runCatching {
        val respuesta = remota.obtener(id)
        local.guardar(respuesta.aEntidad())     // la verdad se escribe en un solo sitio
    }
}
