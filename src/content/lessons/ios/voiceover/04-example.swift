Image(systemName: "heart.fill")
    .accessibilityLabel("Favorito")                 // que es
    .accessibilityValue(esFavorito ? "activado" : "desactivado")   // como esta
    .accessibilityHint("Quita el articulo de la lista de favoritos")  // que hara
    .accessibilityAddTraits(.isButton)              // de que naturaleza es
    .accessibilityRemoveTraits(.isImage)
