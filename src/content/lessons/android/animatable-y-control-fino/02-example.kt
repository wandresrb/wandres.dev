@Composable
fun TarjetaQuePalpita(alerta: Boolean) {
    val escala = remember { Animatable(1f) }

    LaunchedEffect(alerta) {
        if (alerta) {
            escala.animateTo(1.15f, spring(stiffness = Spring.StiffnessMedium))
            escala.animateTo(1f, spring(dampingRatio = Spring.DampingRatioMediumBouncy))
        } else {
            escala.snapTo(1f)
        }
    }

    Tarjeta(Modifier.graphicsLayer { scaleX = escala.value; scaleY = escala.value })
}
