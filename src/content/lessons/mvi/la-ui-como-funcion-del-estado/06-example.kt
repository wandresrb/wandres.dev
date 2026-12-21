// Enumerar los estados es enumerar las pantallas: cada uno es una vista previa
@Preview @Composable
private fun ContadorEnCero() = ContadorScreen(ContadorState(valor = 0), onIntent = {})

@Preview @Composable
private fun ContadorEnLimite() = ContadorScreen(ContadorState(valor = 99), onIntent = {})
