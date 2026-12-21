Box(contentAlignment = Alignment.Center) {
    // Este hijo decide el tamano del contenedor
    Text(mensaje, modifier = Modifier.padding(24.dp))
    // Este se adapta a la medida ya decidida y no la altera
    Superficie(modifier = Modifier.matchParentSize())
    // Y este se ancla a una esquina sin afectar a nada
    Insignia(modifier = Modifier.align(Alignment.TopEnd))
}
