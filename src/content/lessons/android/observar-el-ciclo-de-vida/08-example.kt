lifecycleScope.launch {
    vm.estado
        .flowWithLifecycle(lifecycle, Lifecycle.State.STARTED)
        .collect { pintar(it) }
}
