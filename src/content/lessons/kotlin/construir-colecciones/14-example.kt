val caros: List<Int> = List(1_000_000) { it }        // un objeto por elemento
val baratos: IntArray = IntArray(1_000_000) { it }   // memoria contigua, sin objetos

val suma = baratos.sum()                             // sin empaquetar nada
val convertida = baratos.toList()                    // aqui si se empaqueta todo
