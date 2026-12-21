flowOf(1, 2, 3)                     // valores conocidos de antemano
listOf("a", "b").asFlow()           // desde cualquier Iterable
(1..100).asFlow()                   // desde un rango
generateSequence(1) { it * 2 }.asFlow()
emptyFlow<Int>()                    // termina sin emitir nada
flow { emit(cargarDeRed()) }        // desde una sola llamada suspendida
