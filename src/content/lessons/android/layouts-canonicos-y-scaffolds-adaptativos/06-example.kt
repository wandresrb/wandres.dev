NavigationSuiteScaffold(
    navigationSuiteItems = {
        destinos.forEach { destino ->
            item(
                selected = destino == destinoActual,
                onClick = { irA(destino) },
                icon = { Icon(destino.icono, contentDescription = null) },
                label = { Text(destino.etiqueta) },
            )
        }
    },
) {
    ContenidoDeLaPantalla()
}
