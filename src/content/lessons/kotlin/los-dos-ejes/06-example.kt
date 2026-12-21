val longitud: Int = texto.let { it.length }        // devuelve R: el Int
val mismo:  String = texto.also { log(it) }        // devuelve T: el String

val nombre: String = usuario.run { "$pila $apellido" }   // devuelve R
val creado: Usuario = Usuario().apply { activo = true }  // devuelve T
