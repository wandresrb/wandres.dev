// El coste lo declara quien lo conoce, no quien llama
class PerfilRepo(private val dao: PerfilDao) {
    suspend fun cargar(id: String): Perfil = withContext(Dispatchers.IO) {
        dao.buscar(id)   // seguro de invocar desde el hilo principal
    }
}
