fun burbuja(size: Size, radio: Float, pico: Float): Path = Path().apply {
    val cuerpo = Rect(0f, 0f, size.width, size.height - pico)
    addRoundRect(RoundRect(cuerpo, CornerRadius(radio, radio)))
    moveTo(radio * 2f, cuerpo.bottom)
    lineTo(radio * 2f + pico, size.height)
    lineTo(radio * 3f + pico, cuerpo.bottom)
    close()
}
