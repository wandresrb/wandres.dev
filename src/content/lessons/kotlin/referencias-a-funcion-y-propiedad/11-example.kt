data class Usuario(val nombre: String, val edad: Int)

val fabrica: (String, Int) -> Usuario = ::Usuario
val usuarios = nombres.map { n -> Usuario(n, 0) }      // lambda envolvente
val desdePares = pares.map { (n, e) -> Usuario(n, e) } // desestructurando

// Referencia a propiedad: se lee como funcion de la instancia al valor
val nombres2: List<String> = usuarios.map(Usuario::nombre)
val edades: List<Int> = usuarios.map(Usuario::edad)
val porEdad = usuarios.sortedBy(Usuario::edad)
