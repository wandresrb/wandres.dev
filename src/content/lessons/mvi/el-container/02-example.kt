class PerfilViewModel(
    private val repo: PerfilRepo,
) : ContainerHost<PerfilState, PerfilSideEffect>, ViewModel() {

    override val container = container<PerfilState, PerfilSideEffect>(
        initialState = PerfilState(),
    )
}
