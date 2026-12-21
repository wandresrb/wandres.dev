// Una seccion reutilizable: no es componible, es constructora de intervalos.
fun LazyListScope.seccionArticulos(titulo: String, datos: List<Articulo>) {
    item { CabeceraSeccion(titulo) }
    items(datos, key = { it.id }) { a -> FilaArticulo(a) }
}
