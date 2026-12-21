// La lista dibuja bajo las barras y sus elementos se desplazan por debajo,
// pero ni el primero ni el ultimo quedan tapados.
LazyColumn(
    modifier = Modifier.fillMaxSize().consumeWindowInsets(WindowInsets.safeDrawing),
    contentPadding = WindowInsets.safeDrawing.asPaddingValues(),
) {
    items(elementos, key = { it.id }) { FilaElemento(it) }
}
