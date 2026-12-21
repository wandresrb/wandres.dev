val estado = remember { MutableTransitionState(initialState = false) }
estado.targetState = mostrarPanel

AnimatedVisibility(visibleState = estado, enter = slideInVertically(), exit = fadeOut()) {
    PanelDetalle()
}

if (estado.isIdle && !estado.currentState) liberarRecursosDelPanel()
