val a: Int = 10_000
val caja1: Int? = a          // se genera una caja
val caja2: Int? = a          // se genera otra caja distinta

println(caja1 == caja2)      // true: igualdad estructural
println(caja1 === caja2)     // false: son objetos diferentes
