IconButton(
    onClick = { archivar(conversacion.id) },
    modifier = Modifier.semantics {
        contentDescription = "Archivar conversacion con ${conversacion.remitente}"
    },
) { Icon(Icons.Default.Archive, contentDescription = null) }
