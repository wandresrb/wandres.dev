// Bien: el repositorio se hace cargo de su propia naturaleza
class CatalogoRepo(private val dao: CatalogoDao) {
    suspend fun cargar(): List<Item> = withContext(Dispatchers.IO) {
        dao.consultaBloqueante()
    }
}

// El llamante no necesita saber nada y el codigo queda limpio
fun refrescar() = intent {
    val items = repo.cargar()          // seguro desde cualquier dispatcher
    reduce { state.copy(items = items) }
}
