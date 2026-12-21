// Paso 1: reunir los observables en un solo tipo. La entrada no se toca.
data class BusquedaState(
    val consulta: String = "",
    val contenido: Contenido = Contenido.Vacio,
)

class BusquedaViewModel : ViewModel() {
    private val _state = MutableStateFlow(BusquedaState())
    val state: StateFlow<BusquedaState> = _state.asStateFlow()

    // Los metodos publicos siguen siendo los de siempre
    fun onConsultaCambiada(t: String) = _state.update { it.copy(consulta = t) }
    fun onBuscar() { /* escribe el estado entero, de una pieza */ }
}
