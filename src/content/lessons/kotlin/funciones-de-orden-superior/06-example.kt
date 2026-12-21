infix fun <A, B, C> ((A) -> B).luego(siguiente: (B) -> C): (A) -> C =
    { entrada -> siguiente(this(entrada)) }

val normalizar = String::trim luego String::lowercase
