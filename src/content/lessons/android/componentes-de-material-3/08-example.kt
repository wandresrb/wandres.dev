AlertDialog(
    onDismissRequest = alCerrar,
    title = { Text("Eliminar el archivo") },
    text = { Text("Esta accion no se puede deshacer.") },
    confirmButton = { TextButton(onClick = alConfirmar) { Text("Eliminar") } },
    dismissButton = { TextButton(onClick = alCerrar) { Text("Cancelar") } },
)
