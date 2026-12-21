interface RepositorioPerfil {
    suspend fun obtener(): Perfil
}

class PerfilContainer(
    private val repositorio: RepositorioPerfil,
) : ContainerHost<PerfilState, PerfilEfecto> {

    override val container = scope.container<PerfilState, PerfilEfecto>(PerfilState())

    fun cargar() = intent {
        reduce { state.copy(cargando = true) }
        val perfil = repositorio.obtener()
        reduce { state.copy(cargando = false, perfil = perfil) }
    }
}
