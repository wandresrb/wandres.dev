// El patron de dependencias explicitas, trasladado a Kotlin
data class PerfilEntorno(
    val repo: PerfilRepository,
    val reloj: () -> Instant,
    val io: CoroutineDispatcher,
)

class PerfilViewModel(
    private val env: PerfilEntorno,
) : ContainerHost<PerfilState, PerfilEfecto>, ViewModel() {
    override val container = container<PerfilState, PerfilEfecto>(PerfilState())
    fun cargar(id: String) = intent {
        val perfil = withContext(env.io) { env.repo.perfil(id) }
        reduce { state.copy(perfil = perfil, visto = env.reloj()) }
    }
}
