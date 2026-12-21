val porInicial: Map<Char, List<String>> = palabras.groupBy { it.first() }
val cuantasPorInicial: Map<Char, Int> = palabras.groupingBy { it.first() }.eachCount()
