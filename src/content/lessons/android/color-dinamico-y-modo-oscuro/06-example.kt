// La profundidad como nivel semantico, no como calculo de elevacion.
Surface(color = MaterialTheme.colorScheme.surfaceContainerHigh) {
    Column(Modifier.padding(16.dp)) {
        Text(titulo, style = MaterialTheme.typography.titleMedium)
        Text(cuerpo, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}
