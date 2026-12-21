IconButton(
    onClick = { alternarFavorito() },
    modifier = Modifier.semantics {
        role = Role.Switch
        stateDescription = if (esFavorito) "Marcado" else "Sin marcar"
    },
) {
    Icon(
        imageVector = if (esFavorito) Icons.Filled.Star else Icons.Outlined.Star,
        contentDescription = "Favorito",
    )
}
