val textos: List<String> = listOf("a", "b")
val numeros: List<Int> = listOf(1, 2)

// En tiempo de ejecucion ambas referencias apuntan a la misma clase
println(textos.javaClass == numeros.javaClass)   // true
