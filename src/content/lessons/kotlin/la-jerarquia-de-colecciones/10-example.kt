val fuente = mutableListOf("a", "b")
val vista: List<String> = fuente     // conversion, no copia

println(vista.size)   // 2
fuente.add("c")
println(vista.size)   // 3: es el mismo objeto visto por otra interfaz
