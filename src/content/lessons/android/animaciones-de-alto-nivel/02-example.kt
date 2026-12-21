@Composable
fun BotonPrincipal(seleccionado: Boolean, onClick: () -> Unit) {
    val color by animateColorAsState(
        targetValue = if (seleccionado) MaterialTheme.colorScheme.primary
                      else MaterialTheme.colorScheme.surfaceVariant,
        label = "colorBoton",
    )
    val elevacion by animateDpAsState(
        targetValue = if (seleccionado) 8.dp else 0.dp,
        label = "elevacionBoton",
    )
    Surface(color = color, shadowElevation = elevacion, onClick = onClick) {
        Text("Continuar", Modifier.padding(16.dp))
    }
}
