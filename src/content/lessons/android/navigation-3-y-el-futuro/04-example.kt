@Serializable data object Catalogo : NavKey
@Serializable data class Detalle(val id: String) : NavKey

@Composable
fun AppRoot() {
    val pila = rememberNavBackStack(Catalogo)

    NavDisplay(
        backStack = pila,
        onBack = { veces -> repeat(veces) { pila.removeLastOrNull() } },
        entryProvider = entryProvider {
            entry<Catalogo> {
                PantallaCatalogo(alPulsar = { id -> pila.add(Detalle(id)) })
            }
            entry<Detalle> { clave ->
                PantallaDetalle(id = clave.id)
            }
        },
    )
}
