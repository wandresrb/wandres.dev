// Mal: el fondo se pinta pero nadie actualiza el color del contenido.
Box(Modifier.background(MaterialTheme.colorScheme.primary)) { Text("Aviso") }

// Bien: la superficie pinta y ademas instala el color legible correspondiente.
Surface(color = MaterialTheme.colorScheme.primary) { Text("Aviso") }
