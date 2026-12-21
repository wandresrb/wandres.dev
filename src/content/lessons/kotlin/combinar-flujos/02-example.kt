val a = flowOf(1, 2, 3).onEach { delay(100) }
val b = flowOf("x", "y").onEach { delay(250) }

combine(a, b) { n, s -> "$n$s" }   // 2x, 3x, 3y  (aprox., según tiempos)
a.zip(b) { n, s -> "$n$s" }        // 1x, 2y      (termina con el corto)
