// Mal: la logica ya eligio el destino y retiene el controlador
navController.navigate("detalle/$id")

// Bien: la logica nombra el hecho, la pantalla decide a donde lleva
postSideEffect(PerfilEfecto.RegistroCompletado(usuarioId = id))
