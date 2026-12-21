SharedTransitionLayout {
    AnimatedContent(targetState = seleccionado, label = "listaDetalle") { id ->
        if (id == null) {
            ListaDeGatos(
                onAbrir = { seleccionado = it },
                modificadorDeFoto = { gatoId ->
                    Modifier.sharedElement(
                        sharedContentState = rememberSharedContentState(key = "foto-$gatoId"),
                        animatedVisibilityScope = this@AnimatedContent,
                    )
                },
            )
        } else {
            DetalleDelGato(
                id = id,
                modificadorDeFoto = Modifier.sharedElement(
                    sharedContentState = rememberSharedContentState(key = "foto-$id"),
                    animatedVisibilityScope = this@AnimatedContent,
                ),
            )
        }
    }
}
