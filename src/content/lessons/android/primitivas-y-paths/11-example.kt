class BurbujaShape(private val pico: Dp) : Shape {
    override fun createOutline(
        size: Size,
        layoutDirection: LayoutDirection,
        density: Density,
    ): Outline = Outline.Generic(
        burbuja(size, radio = with(density) { 12.dp.toPx() }, pico = with(density) { pico.toPx() })
    )
}
