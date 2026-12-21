// Imperativo: cada evento debe parchear TODOS los widgets afectados
fun mostrarCargando() {
    progressBar.visibility = View.VISIBLE
    recyclerView.visibility = View.GONE
    errorText.visibility = View.GONE
    // si olvidas una linea, la pantalla queda en un estado ilegal
}

// Declarativo: describes la pantalla entera para cada estado posible
@Composable
fun Pantalla(estado: UiState) {
    when (estado) {
        is UiState.Cargando -> Spinner()
        is UiState.Contenido -> Lista(estado.items)
        is UiState.Error -> Mensaje(estado.texto)
    }
}
