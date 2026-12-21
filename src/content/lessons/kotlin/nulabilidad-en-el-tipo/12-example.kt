val a: Int = 1_000        // primitivo int, sin objeto
val b: Int? = 1_000       // objeto Integer, con boxing
val c: Int? = 1_000

println(b == c)           // true: compara por equals
println(b === c)          // false fuera del rango cacheado: identidades distintas
