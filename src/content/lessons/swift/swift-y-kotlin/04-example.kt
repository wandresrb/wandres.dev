val nombre: String? = usuario?.perfil?.nombre
val saludo = nombre?.let { "Hola, $it" } ?: "Hola"

if (nombre != null && nombre.length > 2) registrar(nombre)  // conversion inteligente
