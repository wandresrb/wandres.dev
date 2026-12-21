// Alinear el texto por su linea base sin envolver en otro contenedor
fun Modifier.primeraLineaBase(desde: Dp) = layout { medible, restricciones ->
    val colocable = medible.measure(restricciones)
    val base = colocable[FirstBaseline]
    val alturaTotal = colocable.height + desde.roundToPx() - base
    layout(colocable.width, alturaTotal) {
        colocable.placeRelative(0, desde.roundToPx() - base)
    }
}
