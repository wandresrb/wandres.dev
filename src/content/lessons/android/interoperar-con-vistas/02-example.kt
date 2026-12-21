@Composable
fun MapaClasico(centro: LatLng, modifier: Modifier = Modifier) {
    AndroidView(
        modifier = modifier,
        factory = { contexto ->
            // se ejecuta UNA vez: aqui se construye y se configura lo inmutable
            MapView(contexto).apply { onCreate(null) }
        },
        update = { vista ->
            // se ejecuta tras la creacion y en cada recomposicion que cambie sus lecturas
            vista.moverA(centro)
        },
        onRelease = { vista ->
            // la vista sale de la composicion y no volvera: libera recursos
            vista.onDestroy()
        },
    )
}
