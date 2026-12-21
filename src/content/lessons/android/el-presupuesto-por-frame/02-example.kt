// Lectura demasiado arriba: cada desplazamiento recompone toda la pantalla
@Composable
fun Pantalla(estado: LazyListState) {
    val indice = estado.firstVisibleItemIndex   // se lee en composicion
    Cabecera(visible = indice == 0)
    Lista(estado)
}

// Lectura diferida: solo se recompone quien de verdad depende del valor
@Composable
fun PantallaCorrecta(estado: LazyListState) {
    val enLaCima by remember {
        derivedStateOf { estado.firstVisibleItemIndex == 0 }
    }
    Cabecera(visible = enLaCima)
    Lista(estado)
}
