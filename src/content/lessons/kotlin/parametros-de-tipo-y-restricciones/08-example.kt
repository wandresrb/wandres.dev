fun <T : Comparable<T>> maximo(a: T, b: T): T = if (a > b) a else b

maximo(3, 9)                  // Int es Comparable<Int>
maximo("alfa", "beta")        // String es Comparable<String>
// maximo(3, "beta")          // no hay ningun T que satisfaga ambas cosas
