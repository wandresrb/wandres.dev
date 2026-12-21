sealed interface BusquedaIntent {
    data class ConsultaCambiada(val texto: String) : BusquedaIntent
    data object Buscar : BusquedaIntent
    data object Reintentar : BusquedaIntent
}
