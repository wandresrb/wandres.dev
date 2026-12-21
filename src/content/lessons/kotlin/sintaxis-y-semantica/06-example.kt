context(_: Transaccion)
fun eliminar(id: String) = repositorio.borrar(id)   // exige la transaccion sin nombrarla
