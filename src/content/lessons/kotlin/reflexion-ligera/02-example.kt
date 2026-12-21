val k = Pedido::class

println(k.simpleName)          // Pedido
println(k.qualifiedName)       // com.ejemplo.Pedido
println(k.isInstance(algo))    // comprobacion de pertenencia
println(k == otro::class)      // identidad estable, apta como clave

val j = k.java                 // puente hacia la reflexion de la plataforma
