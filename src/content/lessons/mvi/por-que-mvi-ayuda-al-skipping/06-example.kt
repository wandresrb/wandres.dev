// Desperdicia el salto: cualquier cambio del estado invalida a los dos hijos.
@Composable
fun Bandeja(state: BandejaState, onAbrir: (Long) -> Unit) {
    Cabecera(state = state)
    Lista(state = state, onAbrir = onAbrir)
}

// Aprovecha el salto: cada hijo depende solo de lo que usa.
@Composable
fun Bandeja(state: BandejaState, onAbrir: (Long) -> Unit) {
    Cabecera(titulo = state.titulo, cargando = state.cargando)
    Lista(mensajes = state.mensajes, onAbrir = onAbrir)
}
