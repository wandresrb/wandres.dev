// Se recalcula en cada recomposicion aunque la lista no haya cambiado
val visibles = posts.filter { it.publicado }.sortedByDescending { it.fecha }

// Solo se recalcula cuando cambia aquello de lo que depende
val visibles by remember(posts) {
    derivedStateOf { posts.filter { it.publicado }.sortedByDescending { it.fecha } }
}
