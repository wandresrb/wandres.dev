fun normalizar(t: String): String = t.trim().lowercase()

val ref = ::normalizar
println(ref.name)        // normalizar, sin kotlin-reflect
println(ref("  Hola "))  // llamada directa, sin coste reflexivo

data class Cliente(val alias: String, val activo: Boolean)

val prop = Cliente::alias
println(prop.name)               // alias
println(prop.get(unCliente))     // acceso directo al metodo de lectura
