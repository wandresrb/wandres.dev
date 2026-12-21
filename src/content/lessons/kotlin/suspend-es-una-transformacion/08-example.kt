// Ambas terminan llamando a resumeWith con el Result adecuado
cont.resume(usuario)
cont.resumeWithException(IllegalStateException("no encontrado"))
