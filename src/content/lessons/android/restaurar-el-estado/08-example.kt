data class Filtro(val texto: String, val soloFavoritos: Boolean)

val FiltroSaver = listSaver<Filtro, Any>(
    save = { filtro -> listOf(filtro.texto, filtro.soloFavoritos) },
    restore = { lista -> Filtro(lista[0] as String, lista[1] as Boolean) },
)

@Composable
fun Panel() {
    var filtro by rememberSaveable(stateSaver = FiltroSaver) {
        mutableStateOf(Filtro("", false))
    }
    var expandido by rememberSaveable { mutableStateOf(false) }
    // ...
}
