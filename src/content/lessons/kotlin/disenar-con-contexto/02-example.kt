// Suspende la primera: la moneda cambia el resultado, es un argumento
fun convertir(importe: Dinero, destino: Moneda): Dinero

// Suspende la segunda: cambia en cada iteracion, no delimita ninguna region
fun procesarUsuario(id: UsuarioId, datos: Datos): Resultado

// Pasa las tres: transversal, regional y semanticamente irrelevante
context(tx: Transaccion)
fun guardar(datos: Datos): Unit
