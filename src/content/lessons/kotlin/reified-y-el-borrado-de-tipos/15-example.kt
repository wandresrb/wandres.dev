inline fun <reified T> esDelTipo(valor: Any): Boolean = valor is T

esDelTipo<List<String>>(listOf(1, 2, 3))   // true: solo se comprueba que es una lista
