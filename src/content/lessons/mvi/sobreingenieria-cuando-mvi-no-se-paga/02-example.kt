// Ceremonia completa para algo que no tiene transiciones interesantes
sealed interface AjustesIntent {
    data class CambiarNotificaciones(val activo: Boolean) : AjustesIntent
    data class CambiarTemaOscuro(val activo: Boolean) : AjustesIntent
    data class CambiarSonido(val activo: Boolean) : AjustesIntent
}

// Lo que la pantalla necesitaba de verdad
fun cambiarTemaOscuro(activo: Boolean) = intent {
    reduce { state.copy(temaOscuro = activo) }
    prefs.guardarTema(activo)
}
