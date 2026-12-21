AnimatedContent(
    targetState = paso,
    transitionSpec = {
        if (targetState > initialState) {
            slideInHorizontally { ancho -> ancho } togetherWith
                slideOutHorizontally { ancho -> -ancho }
        } else {
            slideInHorizontally { ancho -> -ancho } togetherWith
                slideOutHorizontally { ancho -> ancho }
        }.using(SizeTransform(clip = false))
    },
    contentKey = { it },
    label = "pasoFormulario",
) { pasoActual ->
    ContenidoDelPaso(pasoActual)
}
