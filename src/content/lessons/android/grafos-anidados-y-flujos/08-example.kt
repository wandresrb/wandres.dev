// En el selector, antes de desapilar.
navController.previousBackStackEntry
    ?.savedStateHandle
    ?.set("categoriaElegida", categoria.id)
navController.popBackStack()

// En el destino que espera, observando el valor.
val resultado by entrada.savedStateHandle
    .getStateFlow<String?>("categoriaElegida", null)
    .collectAsStateWithLifecycle()
