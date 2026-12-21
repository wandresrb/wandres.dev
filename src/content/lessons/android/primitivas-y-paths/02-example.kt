Canvas(Modifier.size(160.dp)) {
    val grosor = 14.dp.toPx()
    val recuadro = Size(size.width - grosor, size.height - grosor)
    val esquina = Offset(grosor / 2f, grosor / 2f)

    drawArc(
        color = Color(0xFF313244),
        startAngle = -90f,
        sweepAngle = 360f,
        useCenter = false,
        topLeft = esquina,
        size = recuadro,
        style = Stroke(width = grosor),
    )
    drawArc(
        brush = Brush.sweepGradient(listOf(Color(0xFF89B4FA), Color(0xFFF5C2E7))),
        startAngle = -90f,
        sweepAngle = 240f,
        useCenter = false,
        topLeft = esquina,
        size = recuadro,
        style = Stroke(width = grosor, cap = StrokeCap.Round),
    )
}
