fun registrar(msg: String) {           // : Unit implicito
    println(msg)
}

fun registrar2(msg: String): Unit = println(msg)   // println devuelve Unit

val f: (String) -> Unit = ::registrar  // Unit ocupa un hueco de tipo
