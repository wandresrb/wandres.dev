// Mal: mil intervalos y un filtrado en cada reconstruccion del bloque.
LazyColumn {
    articulos.filter { it.visible }.forEach { a -> item { FilaArticulo(a) } }
}

// Bien: un solo intervalo, y el filtrado resuelto antes de llegar aqui.
LazyColumn {
    items(articulosVisibles) { a -> FilaArticulo(a) }
}
