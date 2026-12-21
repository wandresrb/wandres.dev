val guardada: (Int) -> Unit = { println(it) }

fun demostracion() {
    repetir(3) { println(it) }   // insercion completa: no hay objeto
    repetir(3, guardada)         // el cuerpo se copia, pero invoke sigue existiendo
}
