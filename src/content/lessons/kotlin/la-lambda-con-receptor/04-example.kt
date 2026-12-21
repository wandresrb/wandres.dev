val conReceptor: Int.(Int) -> Int = { otro -> this + otro }
val sinReceptor: (Int, Int) -> Int = conReceptor   // conversion aceptada

println(3.conReceptor(4))    // 7
println(sinReceptor(3, 4))   // 7
