// Todo se compone, se mide y se coloca aunque solo se vean seis filas.
Column(modifier = Modifier.verticalScroll(rememberScrollState())) {
    articulos.forEach { articulo -> FilaArticulo(articulo) }
}
