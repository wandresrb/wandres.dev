@Composable
fun FilaArticulo(articulo: Articulo) {
    // Muere al salir de pantalla: vuelve a false al reentrar.
    var expandida by remember { mutableStateOf(false) }

    // Sobrevive porque se archiva asociado a la clave del elemento.
    var favorito by rememberSaveable { mutableStateOf(false) }
}
