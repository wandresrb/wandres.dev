// Reconstrucción conceptual de lo que hace la librería
public val ViewModel.viewModelScope: CoroutineScope
    get() = getCloseable(SCOPE_KEY)
        ?: CloseableCoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
            .also { addCloseable(SCOPE_KEY, it) }
