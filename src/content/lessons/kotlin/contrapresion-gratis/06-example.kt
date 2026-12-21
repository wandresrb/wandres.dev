val t = measureTimeMillis {
    flow { repeat(3) { delay(100); emit(it) } }
        .buffer()                 // capacidad por defecto, politica de suspension
        .collect { delay(200) }
}
// t ronda los 700 ms: productor y consumidor se solapan
