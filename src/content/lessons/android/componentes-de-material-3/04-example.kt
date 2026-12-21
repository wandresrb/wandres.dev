// Un solo declarativo; el armazon elige barra, rail o cajon segun la ventana.
NavigationSuiteScaffold(
    navigationSuiteItems = {
        destinos.forEach { destino ->
            item(
                selected = destino == actual,
                onClick = { alCambiar(destino) },
                icon = { Icon(destino.icono, contentDescription = destino.etiqueta) },
                label = { Text(destino.etiqueta) },
            )
        }
    },
) { Contenido(actual) }
