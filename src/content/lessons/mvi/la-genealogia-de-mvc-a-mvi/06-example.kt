class PerfilViewModel(private val repo: Repo) : ViewModel() {
    val nombre = MutableStateFlow("")
    val cargando = MutableStateFlow(false)
    val error = MutableStateFlow<String?>(null)

    fun cargar() {
        cargando.value = true
        viewModelScope.launch {
            val r = repo.pedirPerfil()
            cargando.value = false
            if (r.ok) nombre.value = r.nombre else error.value = r.mensaje
        }
    }
}
