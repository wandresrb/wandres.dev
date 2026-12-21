val respaldo = mutableListOf("a", "b")
val vista: List<String> = respaldo   // la misma instancia, otro tipo estatico

respaldo.add("c")                     // vista tambien "cambio"
// vista.equals seguiria devolviendo true frente a si misma
