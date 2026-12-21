suspend fun ejemplo() = coroutineScope {          // este es el padre
    val a = launch { trabajoLargo() }             // hija registrada
    val b = launch { otroTrabajo() }              // hija registrada

    a.join()                    // espera solo a la hija a
    println("a termino, b puede seguir viva")
}                               // el bloque no retorna hasta que b tambien termina
