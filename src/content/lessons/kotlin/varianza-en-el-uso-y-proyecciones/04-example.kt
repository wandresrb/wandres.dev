fun rellenar(destino: Array<in String>, valor: String) {
    for (i in destino.indices) {
        destino[i] = valor          // valido: escribir es lo que la proyeccion in permite
    }
    // val s: String = destino[0]   // prohibido: lo leido solo es Any?
}

rellenar(Array<Any>(3) { "" }, "hola")
rellenar(Array<CharSequence>(3) { "" }, "hola")
