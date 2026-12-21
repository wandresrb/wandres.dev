// Grano fino: primero restringir al ciclo de vida, después operar y coleccionar
val owner = LocalLifecycleOwner.current
LaunchedEffect(owner) {
    viewModel.container.stateFlow
        .flowWithLifecycle(owner.lifecycle, Lifecycle.State.STARTED)
        .map { it.mensajesSinLeer }
        .distinctUntilChanged()
        .collect { contador -> insignia.actualizar(contador) }
}
