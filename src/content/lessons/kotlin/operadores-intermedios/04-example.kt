val f = flowOf(1, 2, 3)
    .map { println("mapeando $it"); it * 2 }
    .filter { println("filtrando $it"); it > 2 }
// Aqui no se ha impreso absolutamente nada

f.collect { println(it) }   // ahora si: mapeando 1, filtrando 2, ...
