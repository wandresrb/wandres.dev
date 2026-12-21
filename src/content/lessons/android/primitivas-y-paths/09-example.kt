val patron = PathEffect.dashPathEffect(
    intervals = floatArrayOf(12.dp.toPx(), 8.dp.toPx()),
    phase = desfaseAnimado,
)
drawPath(contorno, Color(0xFFF9E2AF), style = Stroke(width = 2.dp.toPx(), pathEffect = patron))
