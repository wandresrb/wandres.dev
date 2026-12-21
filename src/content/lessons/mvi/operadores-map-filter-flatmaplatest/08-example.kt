data class PantallaState(val items: List<Item>, val filtro: Filtro, val hayRed: Boolean)

val estado: Flow<PantallaState> = combine(
    repo.items(),          // cambia cuando cambia la base de datos
    filtros.seleccion(),   // cambia cuando el usuario toca un chip
    red.conectividad(),    // cambia cuando entra o sale el wifi
) { items, filtro, hayRed ->
    PantallaState(items.filter(filtro::admite), filtro, hayRed)
}
