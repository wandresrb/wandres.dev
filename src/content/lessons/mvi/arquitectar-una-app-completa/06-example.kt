// El identificador viaja por la ruta; los datos los pide la pantalla destino
composable(
    route = "perfil/{perfilId}",
    arguments = listOf(navArgument("perfilId") { type = NavType.StringType }),
) { PerfilRoute() }

// El ViewModel recupera el argumento y sobrevive a la muerte del proceso
class PerfilViewModel(
    handle: SavedStateHandle,
    private val repo: PerfilRepository,
) : ContainerHost<PerfilState, PerfilEfecto>, ViewModel() {
    private val perfilId: String = checkNotNull(handle["perfilId"])
    override val container = container<PerfilState, PerfilEfecto>(PerfilState())
}
