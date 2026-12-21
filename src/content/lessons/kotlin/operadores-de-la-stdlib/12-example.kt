val porId = usuarios.associate { it.id to it }        // un Pair por elemento
val mejor  = usuarios.associateBy { it.id }           // sin Pair intermedio
val cargas = usuarios.associateWith { calcularCarga(it) }
