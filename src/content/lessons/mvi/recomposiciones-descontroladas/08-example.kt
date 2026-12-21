// La lambda se construye una vez y el identificador viaja como argumento
LazyColumn {
    items(posts, key = { it.id }) { post ->
        PostFila(post = post, onPulsar = alPulsarPost)
    }
}
