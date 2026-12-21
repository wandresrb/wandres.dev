fun procesar(datos: List<String>) { }
// fun procesar(datos: List<Int>) { }        // error: declaraciones con la misma firma JVM

@JvmName("procesarEnteros")
fun procesarEnteros(datos: List<Int>) { }    // la salida habitual es renombrar en la JVM
