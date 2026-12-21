Box(
    modifier = Modifier
        .size(48.dp)                     // objetivo tactil real
        .clickable(onClick = onCerrar)
        .padding(12.dp),                 // el icono queda a 24dp visuales
    contentAlignment = Alignment.Center,
) {
    Icon(Icons.Default.Close, contentDescription = "Cerrar")
}
