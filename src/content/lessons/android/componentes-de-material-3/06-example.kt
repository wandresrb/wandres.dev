// Cambia el fondo y hereda el resto, incluido el estado deshabilitado.
Button(
    onClick = alConfirmar,
    colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.tertiary),
    shape = MaterialTheme.shapes.small,
) { Text("Confirmar") }
