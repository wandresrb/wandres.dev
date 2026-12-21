class BorradorViewModel(
    private val guardado: SavedStateHandle,
) : ContainerHost<BorradorState, BorradorSideEffect>, ViewModel() {

    override val container = container<BorradorState, BorradorSideEffect>(
        BorradorState(texto = guardado["texto"] ?: "")
    )

    fun escribir(nuevo: String) = intent {
        guardado["texto"] = nuevo          // sobrevive a la muerte del proceso
        reduce { state.copy(texto = nuevo) }
    }
}
