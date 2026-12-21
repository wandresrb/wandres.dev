class FormularioViewModel(
    savedStateHandle: SavedStateHandle,
) : ContainerHost<FormularioState, FormularioEffect>, ViewModel() {

    override val container = container<FormularioState, FormularioEffect>(
        initialState = FormularioState(),
        savedStateHandle = savedStateHandle,
    )
}
