val transicion = rememberInfiniteTransition(label = "shimmer")
val avance = transicion.animateFloat(
    initialValue = 0f,
    targetValue = 1f,
    animationSpec = infiniteRepeatable(tween(1200, easing = LinearEasing)),
    label = "avance",
)
Modifier.drawWithCache {
    val ancho = size.width
    onDrawBehind {
        val x = -ancho + 2f * ancho * avance.value
        drawRect(
            brush = Brush.linearGradient(
                colors = listOf(Color(0xFF313244), Color(0xFF585B70), Color(0xFF313244)),
                start = Offset(x, 0f),
                end = Offset(x + ancho / 2f, 0f),
            ),
        )
    }
}
