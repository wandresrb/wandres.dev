// Mal: la decision de marca vive esparcida por las pantallas.
Text("Confirmar", color = Color(0xFF1B5E20), fontSize = 18.sp)

// Bien: la pantalla expresa intencion; el tema decide la apariencia.
Text(
    text = stringResource(R.string.confirmar),
    color = MaterialTheme.colorScheme.primary,
    style = MaterialTheme.typography.labelLarge,
)
