@Composable
fun ListaArticulos(articulos: List<Articulo>) {
    Column {
        articulos.forEach { articulo ->
            key(articulo.id) {          // identidad de dominio, no de posicion
                FilaArticulo(articulo)
            }
        }
    }
}
