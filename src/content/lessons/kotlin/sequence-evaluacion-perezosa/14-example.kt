// Casi siempre mas rapido: la entrada es pequena y todo se procesa
val a = usuarios.filter { it.activo }.map { it.nombre }

// Casi siempre mas rapido: entrada grande y el terminal cortocircuita
val b = registros.asSequence().map(::parsear).first { it.esValido }
