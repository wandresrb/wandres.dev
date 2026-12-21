class Peticion(val url: String) {

    class Cabecera(val clave: String, val valor: String)   // anidada, independiente

    val cabeceras = mutableListOf<Cabecera>()
}

val c = Peticion.Cabecera("Accept", "application/json")     // sin instancia de Peticion
