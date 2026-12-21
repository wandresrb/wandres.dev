Canvas(modifier = Modifier.size(120.dp)) {
    val radio = size.minDimension / 2f
    drawCircle(
        color = Color(0xFF89B4FA),
        radius = radio,
        center = center,
        style = Stroke(width = 6.dp.toPx()),
    )
    withTransform({ rotate(degrees = 35f, pivot = center) }) {
        drawLine(
            color = Color(0xFFF5C2E7),
            start = center,
            end = Offset(center.x, center.y - radio),
            strokeWidth = 4.dp.toPx(),
            cap = StrokeCap.Round,
        )
    }
}
