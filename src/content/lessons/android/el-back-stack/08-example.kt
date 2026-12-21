// Salir de un vestibulo: el destino de partida deja de existir.
navController.navigate(Inicio) {
    popUpTo(Vestibulo) { inclusive = true }
}
