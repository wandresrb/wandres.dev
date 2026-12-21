Modifier.drawWithCache {
    val trazo = Path().apply {
        moveTo(0f, size.height)
        lineTo(size.width / 2f, 0f)
        lineTo(size.width, size.height)
        close()
    }
    val pincel = Brush.verticalGradient(listOf(Color(0xFFA6E3A1), Color(0xFF94E2D5)))
    onDrawBehind {
        drawPath(trazo, pincel)
    }
}
