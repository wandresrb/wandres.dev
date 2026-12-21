// Mide con el reloj de la composicion: sigue coleccionando en segundo plano
val estado by viewModel.container.stateFlow.collectAsState()

// Mide con el reloj del propietario de la vista: se detiene al salir de iniciado
val estado by viewModel.container.stateFlow.collectAsStateWithLifecycle()
