// Antes: intestable, el salto es invisible desde fuera
class RepositorioMalo(private val api: Api) {
    suspend fun cargar(id: String): Ficha =
        withContext(Dispatchers.IO) { api.pedir(id) }
}

// Después: la dependencia temporal es explícita y sustituible
class Repositorio(
    private val api: Api,
    private val io: CoroutineDispatcher = Dispatchers.IO,
) {
    suspend fun cargar(id: String): Ficha =
        withContext(io) { api.pedir(id) }
}

@Test
fun cargaLaFicha() = runTest {
    val repo = Repositorio(ApiFalsa(), StandardTestDispatcher(testScheduler))
    assertEquals(Ficha("7"), repo.cargar("7"))
}
