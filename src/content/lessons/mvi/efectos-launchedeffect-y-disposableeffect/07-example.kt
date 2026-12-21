// Sin el ayudante de Orbit, el patrón se escribe a mano con las piezas del nivel
val owner = LocalLifecycleOwner.current
LaunchedEffect(viewModel, owner) {                    // clave estable: no se relanza al recomponer
    viewModel.container.sideEffectFlow
        .flowWithLifecycle(owner.lifecycle, Lifecycle.State.STARTED)
        .collect { efecto -> manejar(efecto) }
}
