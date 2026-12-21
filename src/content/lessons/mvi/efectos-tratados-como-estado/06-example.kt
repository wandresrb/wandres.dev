// Consumo correcto: solo mientras la pantalla esta en primer plano
LaunchedEffect(Unit) {
    lifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
        vm.container.sideEffectFlow.collect { efecto ->
            when (efecto) {
                is PerfilEfecto.Aviso -> mostrarAviso(efecto.texto)
                is PerfilEfecto.IrADetalle -> navegar(efecto.id)
                PerfilEfecto.PedirPermisoCamara -> pedirPermiso()
            }
        }
    }
}
