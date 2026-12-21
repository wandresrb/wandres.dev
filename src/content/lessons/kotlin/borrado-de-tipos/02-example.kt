val cadenas = listOf("a", "b")
val enteros = listOf(1, 2)

println(cadenas.javaClass == enteros.javaClass)   // true
println(cadenas::class)                           // la misma clase para ambas
