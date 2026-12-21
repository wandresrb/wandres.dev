val a = intArrayOf(1, 2, 3)
val b = intArrayOf(1, 2, 3)

a == b                 // false: comparacion por identidad
a.contentEquals(b)     // true: comparacion por contenido
a.toList()             // empaqueta los tres elementos
a.asList()             // vista sobre el array, empaqueta solo al leer
