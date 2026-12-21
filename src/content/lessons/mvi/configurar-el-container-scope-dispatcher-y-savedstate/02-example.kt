class BusquedaViewModel(
    private val repo: BusquedaRepo,
) : ContainerHost<BusquedaState, BusquedaEffect>, ViewModel() {

    override val container = container<BusquedaState, BusquedaEffect>(
        initialState = BusquedaState(),
        buildSettings = {
            intentDispatcher = Dispatchers.Default
            repeatOnSubscribedStopTimeout = 500L
        },
        onCreate = { observarHistorial() },
    )
}
