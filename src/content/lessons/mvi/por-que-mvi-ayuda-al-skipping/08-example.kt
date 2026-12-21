// La lectura ocurre dentro del hijo: el parametro en si no cambia nunca.
@Composable
fun Pie(totalProveedor: () -> Int) {
    Text("Total: " + totalProveedor())
}
