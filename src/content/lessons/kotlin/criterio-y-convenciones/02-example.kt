// Promesas respetadas: cada nombre anticipa lo que hay dentro
val cliente = Cliente().apply { tiempoDeEspera = 30 }
val id      = respuesta.let { extraerId(it) }
val guardado = usuario.also { auditoria.registrar(it) }
