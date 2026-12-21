val suma = numeros.reduce { acc, n -> acc + n }              // lanza si esta vacia
val total = numeros.fold(0L) { acc, n -> acc + n }           // acumulador de otro tipo
val indice = palabras.fold(mutableMapOf<Char, MutableList<String>>()) { acc, p ->
    acc.getOrPut(p.first()) { mutableListOf() }.add(p); acc
}
