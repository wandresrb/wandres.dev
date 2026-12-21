// dominio: no conoce a nadie
interface PerfilRepository {
    suspend fun perfil(id: String): Perfil
    fun observarPerfil(id: String): Flow<Perfil>
}

// datos: implementa la interfaz del dominio
class PerfilRepositoryImpl(
    private val api: PerfilApi,
    private val dao: PerfilDao,
) : PerfilRepository {
    override suspend fun perfil(id: String): Perfil =
        runCatching { api.perfil(id).also { dao.guardar(it.aEntidad()) } }
            .getOrElse { dao.leer(id) ?: throw PerfilNoDisponible(id) }
            .aDominio()
    override fun observarPerfil(id: String): Flow<Perfil> =
        dao.observar(id).map { it.aDominio() }
}
