@OptIn(ExperimentalContracts::class)
fun <T : Any> comprobarTipo(v: Any?): Boolean {
    contract { returns(true) implies (v is String) }   // valido: comprobacion de tipo
    return v is String
}

// contract { returns(true) implies (v.length > 0) }   // invalido: acceso y aritmetica
