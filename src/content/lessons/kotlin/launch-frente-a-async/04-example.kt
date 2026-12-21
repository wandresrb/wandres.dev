val precio: Deferred<Dinero> = async { calcularPrecio() }

val a = precio.await()   // suspende hasta que este listo
val b = precio.await()   // devuelve el mismo valor al instante
