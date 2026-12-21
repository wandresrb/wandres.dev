val a: Int = 1000
val b: Int? = 1000
val c: Int? = 1000

println(b == c)    // true: igualdad estructural sobre el valor
println(b === c)   // false en general: son dos objetos distintos
