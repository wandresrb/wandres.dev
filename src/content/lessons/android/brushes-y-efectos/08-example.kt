Box(
    Modifier
        .graphicsLayer(compositingStrategy = CompositingStrategy.Offscreen)
        .drawWithContent {
            drawContent()
            drawCircle(
                color = Color.Black,
                radius = size.minDimension / 3f,
                blendMode = BlendMode.DstOut,
            )
        }
)
