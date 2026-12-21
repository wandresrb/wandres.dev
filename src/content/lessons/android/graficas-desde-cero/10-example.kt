val progreso = remember { Animatable(0f) }
LaunchedEffect(datos) { progreso.animateTo(1f, tween(700, easing = FastOutSlowInEasing)) }

Modifier.drawWithCache {
    val completo = construirPath(datos, ejeX, ejeY)
    val medidor = PathMeasure().apply { setPath(completo, false) }
    val visible = Path()
    onDrawBehind {
        visible.reset()
        medidor.getSegment(0f, medidor.length * progreso.value, visible, true)
        drawPath(visible, color = Color(0xFF89B4FA), style = Stroke(width = 3.dp.toPx()))
    }
}
