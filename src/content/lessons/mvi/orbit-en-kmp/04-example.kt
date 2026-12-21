// androidMain
class PerfilViewModel(repo: PerfilRepositorio) : ViewModel() {
    val delegado = PerfilContainer(viewModelScope, repo)
}
