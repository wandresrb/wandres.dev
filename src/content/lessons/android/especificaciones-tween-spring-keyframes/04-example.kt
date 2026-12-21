AnimatedVisibility(
    visible = visible,
    enter = fadeIn(tween(250, easing = LinearOutSlowInEasing)) +
            expandVertically(tween(250, easing = FastOutSlowInEasing)),
    exit = fadeOut(tween(150, easing = FastOutLinearInEasing)) +
           shrinkVertically(tween(150)),
) {
    PanelDeAvisos()
}
