// Una politica transversal escrita una vez y valida para toda la pantalla.
fun onIntent(intent: BusquedaIntent) {
    registro.anotar(intent)                              // trazabilidad completa
    if (intent is BusquedaIntent.Buscar && yaEnVuelo) return   // una sola puerta que cerrar
    _state.update { reduce(it, intent) }
}
