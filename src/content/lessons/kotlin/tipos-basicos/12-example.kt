fun registrar(msg: String): Unit { println(msg) }      // vuelve
fun abortar(msg: String): Nothing = error(msg)         // no vuelve
