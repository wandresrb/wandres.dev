data class Cesta(val lineas: MutableList<String>)

val a = Cesta(mutableListOf("pan"))
val b = a.copy()
b.lineas.add("leche")
println(a.lineas)  // [pan, leche]: nunca hubo dos listas
