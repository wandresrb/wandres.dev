// Un nombre por operacion convierte trazas anonimas en trazas legibles
viewModelScope.launch(CoroutineName("perfil.cargarMuro")) {
    repo.cargarMuro(usuarioId)
}
