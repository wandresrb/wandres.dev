fun limpiar(nombre: String): String = nombre.trim()   // lo que se queria escribir

fun registrar(cola: Cola<Tarea>) {
    val descartado = cola.poll()   // descarte explicito y con nombre
}
