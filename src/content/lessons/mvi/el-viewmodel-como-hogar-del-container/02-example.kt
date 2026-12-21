@HiltViewModel
class PerfilViewModel @Inject constructor(
    private val repo: PerfilRepo,
    handle: SavedStateHandle,
) : ContainerHost<PerfilState, PerfilEfecto>, ViewModel() {

    private val usuarioId: String = checkNotNull(handle["usuarioId"])

    override val container = container<PerfilState, PerfilEfecto>(
        initialState = PerfilState(usuarioId = usuarioId),
    ) {
        cargar()   // onCreate: se ejecuta al primer observador
    }
}
