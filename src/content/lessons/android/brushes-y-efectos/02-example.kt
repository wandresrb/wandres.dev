val pincel = Brush.linearGradient(
    0.0f to Color(0xFF11111B),
    0.6f to Color(0xFF313244),
    1.0f to Color(0xFF89B4FA),
    start = Offset.Zero,
    end = Offset(0f, 400f),
    tileMode = TileMode.Mirror,
)
Box(Modifier.fillMaxWidth().height(200.dp).background(pincel))
