val iniciales = state.avatar?.nombreArchivo?.take(2)?.uppercase() ?: "??"

val urlSegura = state.avatar?.url
    ?: return   // corte temprano: el elvis admite expresiones que no retornan
