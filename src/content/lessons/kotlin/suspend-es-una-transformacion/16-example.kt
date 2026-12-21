// Un tipo funcion suspendida sin parametros
val bloque: suspend () -> Usuario = { cargarUsuario("42") }

// Su forma real es aproximadamente esta: recibe la continuacion y devuelve Any
// Function1<Continuation<Usuario>, Any?>
