// El estado es un StateFlow normal: compone con la biblioteca estandar
val nombresVisibles: Flow<List<String>> =
    viewModel.container.stateFlow
        .map { estado -> estado.usuarios.filter { it.visible }.map { it.nombre } }
        .distinctUntilChanged()
