inline fun nivelUno(b: () -> Unit) { preparar(); nivelDos(b); limpiar() }
inline fun nivelDos(b: () -> Unit) { validar(); nivelTres(b) }
inline fun nivelTres(b: () -> Unit) { medir { b() } }

// Cada punto de llamada de nivelUno recibe los tres cuerpos anidados
