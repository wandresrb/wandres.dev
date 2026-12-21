// Finito: sin problema
val lista = flowOf(1, 2, 3).toList()

// Infinito acotado por número de elementos
val tres = estadoDeLaPantalla.take(3).toList()

// Infinito acotado por una condición sobre el contenido
val cargado = estadoDeLaPantalla.first { it is Estado.Cargado }
