val desplazamiento by animateDpAsState(
    targetValue = if (abierto) 0.dp else (-280).dp,
    animationSpec = spring(
        dampingRatio = Spring.DampingRatioMediumBouncy,
        stiffness = Spring.StiffnessLow,
    ),
    label = "cajon",
)
