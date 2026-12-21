@HiltViewModel
class BusquedaViewModel @Inject constructor(
    private val handle: SavedStateHandle,
    private val repo: Repo,
) : ViewModel() {

    // Argumento de navegación: llega solo, sin escribirlo nunca
    private val categoriaId: String = checkNotNull(handle["categoriaId"])

    // Lectura observable: emite el valor guardado y cada cambio posterior
    val consulta: StateFlow<String> = handle.getStateFlow("consulta", "")

    fun escribir(texto: String) {
        handle["consulta"] = texto   // se guardará en el próximo Bundle
    }
}
