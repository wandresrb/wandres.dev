// Secuencial disfrazado: cada await bloquea el arranque del siguiente
val a = async { primero() }.await()
val b = async { segundo() }.await()

// Paralelo real: primero se arranca todo, despues se espera
val ta = async { primero() }
val tb = async { segundo() }
val resultado = combinar(ta.await(), tb.await())
