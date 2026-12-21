// El mismo objeto cumple dos papeles a la vez
val estado = PerfilEstado(completion)

cargarUsuario(id, estado)   // como continuacion que se pasa hacia abajo
estado.resumeWith(valor)    // como receptor de la reanudacion
