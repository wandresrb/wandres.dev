// Lambda final fuera de los parentesis: quita el aspecto de llamada
medir("carga") { cargar() }

// Tipo funcion con receptor: cambia el vocabulario de dentro
fun html(bloque: HtmlBuilder.() -> Unit) { /* ... */ }

// Funcion infix: elimina el punto y los parentesis
infix fun String.version(v: String) { /* ... */ }

// Operador invoke: permite llamar a un objeto como si fuera funcion
operator fun Repositorio.invoke(id: Int) { /* ... */ }

// Extension: anade vocabulario a un tipo ajeno sin tocarlo
fun DependencyHandler.implementation(dep: String) { /* ... */ }

// Delegacion de propiedad: convierte una declaracion en una llamada
val version: String by extra

// Tipo reificado: la clase viaja sin escribirla como argumento
inline fun <reified T> tareas(bloque: T.() -> Unit) { /* ... */ }
