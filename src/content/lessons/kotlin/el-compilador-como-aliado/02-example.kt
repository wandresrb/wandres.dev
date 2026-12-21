fun limpiar(nombre: String): String {
    nombre.trim()          // el resultado se pierde: la cadena es inmutable
    return nombre
}

fun ordenar(datos: List<Int>): List<Int> {
    datos.sorted()         // devuelve una lista nueva que nadie recoge
    return datos
}
