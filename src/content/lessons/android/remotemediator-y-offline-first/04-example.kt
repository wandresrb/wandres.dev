@OptIn(ExperimentalPagingApi::class)
class ArticulosRemoteMediator(
    private val api: ArticulosApi,
    private val db: AppDatabase,
) : RemoteMediator<Int, ArticuloEntity>() {

    override suspend fun initialize(): InitializeAction =
        if (db.clavesDao().antiguedad() > CACHE_VALIDA)
            InitializeAction.LAUNCH_INITIAL_REFRESH
        else InitializeAction.SKIP_INITIAL_REFRESH

    override suspend fun load(
        loadType: LoadType,
        state: PagingState<Int, ArticuloEntity>,
    ): MediatorResult = try {
        val pagina = when (loadType) {
            LoadType.REFRESH -> PRIMERA_PAGINA
            LoadType.PREPEND -> return MediatorResult.Success(true)
            LoadType.APPEND -> {
                val ultimo = state.lastItemOrNull()
                    ?: return MediatorResult.Success(true)
                val claves = db.clavesDao().porArticulo(ultimo.id)
                claves?.siguiente ?: return MediatorResult.Success(true)
            }
        }

        val respuesta = api.articulos(pagina = pagina, tamano = state.config.pageSize)

        db.withTransaction {
            if (loadType == LoadType.REFRESH) {
                db.articuloDao().borrarTodo()
                db.clavesDao().borrarTodo()
            }
            db.clavesDao().insertar(respuesta.items.map {
                ClaveRemota(it.id, anterior = pagina - 1, siguiente = pagina + 1)
            })
            db.articuloDao().insertar(respuesta.items.map { it.aEntidad() })
        }

        MediatorResult.Success(endOfPaginationReached = respuesta.items.isEmpty())
    } catch (e: IOException) {
        MediatorResult.Error(e)
    } catch (e: HttpException) {
        MediatorResult.Error(e)
    }
}
