// Fragil: depende de que la primera se ejecute antes que la segunda
var vistos = 0

@Composable
fun ListaFragil(items: List<String>) {
    Column {
        items.forEach { item ->
            vistos++                 // efecto secundario sobre estado externo
            Text(text = "$vistos. $item")
        }
    }
}
