class PerfilViewModel(
    private val repo: PerfilRepo,
) : ContainerHost<PerfilState, PerfilEffect>, ViewModel() {

    override val container = container<PerfilState, PerfilEffect>(
        initialState = PerfilState(),
    )
}
