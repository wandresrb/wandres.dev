val escala by animateFloatAsState(
    targetValue = if (pulsado) 1f else 1f,
    animationSpec = keyframes {
        durationMillis = 400
        0.9f at 100 using LinearOutSlowInEasing
        1.08f at 250
        1f at 400
    },
    label = "rebotePulsacion",
)
