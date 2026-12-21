Modifier.sharedBounds(
    sharedContentState = rememberSharedContentState(key = TarjetaClave(id)),
    animatedVisibilityScope = this@AnimatedContent,
    enter = fadeIn(),
    exit = fadeOut(),
    resizeMode = SharedTransitionScope.ResizeMode.ScaleToBounds(),
    boundsTransform = { inicial, objetivo ->
        spring(dampingRatio = 0.9f, stiffness = Spring.StiffnessMediumLow)
    },
)
