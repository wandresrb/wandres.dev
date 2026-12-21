// El ambito es una decision sobre el resultado, no sobre el fichero
class EditorViewModel(
    private val subidas: GestorDeSubidas,   // planifica trabajo persistente
) : ViewModel() {

    fun guardarBorrador(texto: String) = viewModelScope.launch {
        repo.guardarLocal(texto)            // muere con la pantalla y esta bien
    }

    fun publicar(texto: String) {
        subidas.encolar(texto)              // debe terminar aunque el usuario salga
    }
}
