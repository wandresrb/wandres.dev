fun copiar(origen: Array<out Any>, destino: Array<Any>) {
    for (i in origen.indices) {
        destino[i] = origen[i]
    }
    // origen[0] = "algo"   // prohibido: la proyeccion out cierra la escritura
}

val enteros: Array<Int> = arrayOf(1, 2, 3)
val destino: Array<Any> = Array(3) { 0 }
copiar(enteros, destino)      // valido: Array<Int> encaja en Array<out Any>
