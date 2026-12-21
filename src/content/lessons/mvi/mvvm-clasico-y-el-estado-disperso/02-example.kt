class BusquedaViewModel(private val repo: Repo) : ViewModel() {
    val consulta = MutableStateFlow("")
    val cargando = MutableStateFlow(false)
    val resultados = MutableStateFlow<List<Item>>(emptyList())
    val error = MutableStateFlow<String?>(null)
    val vacio = MutableStateFlow(false)

    fun onConsultaCambiada(texto: String) { consulta.value = texto }
    fun onBuscar() { /* toca cargando, luego resultados o error, luego vacio */ }
    fun onReintentar() { /* vuelve a tocar los mismos, en otro orden */ }
    fun onLimpiar() { /* y alguno se olvida de limpiar */ }
}
