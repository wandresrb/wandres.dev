val rapido = IntArray(1_000_000)          // cuatro megabytes contiguos
val lento = Array(1_000_000) { 0 }        // un millon de punteros mas un millon de objetos
val listado: List<Int> = List(1_000_000) { 0 }  // lo mismo que el anterior, con envoltorio
