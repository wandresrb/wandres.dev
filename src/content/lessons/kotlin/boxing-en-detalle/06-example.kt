val x: Int? = 127
val y: Int? = 127
println(x == y)    // true: igualdad estructural
println(x === y)   // true: la cache devolvio la misma instancia

val p: Int? = 128
val q: Int? = 128
println(p == q)    // true
println(p === q)   // false: fuera de cache, dos objetos distintos
