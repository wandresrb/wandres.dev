// Antes: la inferencia publica la implementacion concreta y su mutabilidad
fun etiquetas() = mutableListOf("alfa", "beta")
val indice = HashMap<String, Usuario>()

// Despues: el contrato promete lo minimo y la implementacion queda libre
public fun etiquetas(): List<String> = mutableListOf("alfa", "beta")
public val indice: Map<String, Usuario> = HashMap()

internal fun normalizarClave(clave: String): String = clave.trim().lowercase()
