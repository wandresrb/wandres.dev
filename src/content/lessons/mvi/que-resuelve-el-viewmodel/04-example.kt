// Fábrica explícita: útil para entender qué hace la anotación por debajo
class PerfilFactory(private val repo: PerfilRepo) : ViewModelProvider.Factory {
    override fun <T : ViewModel> create(clase: Class<T>): T =
        PerfilViewModel(repo) as T
}

// En la práctica, el grafo de inyección genera esa fábrica por ti
@HiltViewModel
class PerfilViewModel @Inject constructor(private val repo: PerfilRepo) : ViewModel()
