val ancho by animateDpAsState(
    targetValue = if (expandido) 320.dp else 160.dp,
    animationSpec = tween(
        durationMillis = 300,
        delayMillis = 0,
        easing = FastOutSlowInEasing,
    ),
    label = "anchoPanel",
)
