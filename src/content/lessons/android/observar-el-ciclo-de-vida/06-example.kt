override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    lifecycleScope.launch {
        repeatOnLifecycle(Lifecycle.State.STARTED) {
            launch { vm.estado.collect { pintar(it) } }
            launch { vm.ubicacion.collect { mover(it) } }
        }
    }
}
