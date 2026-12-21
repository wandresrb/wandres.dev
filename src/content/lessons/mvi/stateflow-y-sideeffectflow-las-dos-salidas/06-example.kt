// Sistema de vistas: una sola suscripcion para las dos salidas
override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    viewModel.observe(
        lifecycleOwner = this,
        state = ::pintar,
        sideEffect = ::manejar,
    )
}

private fun pintar(estado: BusquedaState) { /* idempotente, sin efectos */ }
private fun manejar(efecto: BusquedaEffect) { /* navegar, avisar, vibrar */ }
