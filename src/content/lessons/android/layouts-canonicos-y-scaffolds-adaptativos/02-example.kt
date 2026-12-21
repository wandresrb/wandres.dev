@Composable
fun PantallaCorreo() {
    val navegador = rememberListDetailPaneScaffoldNavigator<Long>()

    ListDetailPaneScaffold(
        directive = navegador.scaffoldDirective,
        value = navegador.scaffoldValue,
        listPane = {
            AnimatedPane {
                ListaDeCorreos(
                    onSeleccionar = { id -> navegador.navigateTo(ListDetailPaneScaffoldRole.Detail, id) },
                )
            }
        },
        detailPane = {
            AnimatedPane {
                val id = navegador.currentDestination?.contentKey
                if (id != null) DetalleDeCorreo(id) else EstadoVacio()
            }
        },
    )
}
