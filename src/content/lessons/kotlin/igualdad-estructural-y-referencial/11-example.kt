data class Peticion(val url: String) {
    var reintentos: Int = 0
    val cabeceras: MutableMap<String, String> = mutableMapOf()
}

val p1 = Peticion("https://ejemplo.test").apply { reintentos = 3 }
val p2 = Peticion("https://ejemplo.test")

println(p1 == p2)  // true, pese a que no son intercambiables
