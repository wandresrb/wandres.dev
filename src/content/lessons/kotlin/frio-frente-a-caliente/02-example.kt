val temperaturas: Flow<Int> = flow {
    println("abriendo el sensor")     // se ejecuta una vez POR CADA collect
    repeat(3) { emit(leerSensor()) }
}

temperaturas.collect { println(it) }  // abre el sensor, emite 3
temperaturas.collect { println(it) }  // vuelve a abrirlo, emite 3 más
