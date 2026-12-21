val cualquiera: MutableList<Any?> = mutableListOf()
cualquiera.add("texto")
cualquiera.add(42)
cualquiera.add(null)          // todo valido: el tipo del elemento es Any?

val desconocida: MutableList<*> = mutableListOf<String>()
// desconocida.add("texto")   // invalido: el tipo real podria no admitirlo
val leido: Any? = desconocida.firstOrNull()
