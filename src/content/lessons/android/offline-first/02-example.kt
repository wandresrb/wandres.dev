class TareaRepositoryImpl(
    private val dao: TareaDao,
    private val api: TareaApi,
    private val cola: ColaDeSincronizacion,
) : TareaRepository {

    // la lectura jamas toca la red
    override fun observar(): Flow<List<Tarea>> =
        dao.observarTodas().map { filas -> filas.map(TareaEntity::aDominio) }

    override suspend fun sincronizar(): Result<Unit> = runCatching {
        val remotas = api.listar(desde = dao.ultimaMarca())
        dao.insertarOActualizar(remotas.map(TareaDto::aEntidad))
    }
}
