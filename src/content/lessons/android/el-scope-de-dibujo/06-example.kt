// Desvanecer el borde inferior de una lista sin tocar su contenido.
Modifier.drawWithContent {
    drawContent()
    drawRect(
        brush = Brush.verticalGradient(
            colors = listOf(Color.Transparent, Color(0xFF11111B)),
            startY = size.height - 48.dp.toPx(),
            endY = size.height,
        ),
    )
}
