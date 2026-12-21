// commonMain
data class PerfilEstado(
    val cargando: Boolean = false,
    val nombre: String = "",
    val error: String? = null,
)

sealed interface PerfilEfecto {
    data class Avisar(val mensaje: String) : PerfilEfecto
}

class PerfilContainer(
    scope: CoroutineScope,
    private val repo: PerfilRepositorio,
) : ContainerHost<PerfilEstado, PerfilEfecto> {

    override val container = scope.container<PerfilEstado, PerfilEfecto>(PerfilEstado())

    fun cargar() = intent {
        reduce { state.copy(cargando = true, error = null) }
        val resultado = repo.obtener()
        reduce {
            resultado.fold(
                onSuccess = { state.copy(cargando = false, nombre = it.nombre) },
                onFailure = { state.copy(cargando = false, error = it.message) },
            )
        }
        if (resultado.isFailure) postSideEffect(PerfilEfecto.Avisar("No se pudo cargar"))
    }
}
