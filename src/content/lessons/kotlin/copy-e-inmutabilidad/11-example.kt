// Encapsular es la opcion que casi siempre gana
fun Cuenta.conCiudad(ciudad: String): Cuenta =
    copy(perfil = perfil.copy(direccion = perfil.direccion.copy(ciudad = ciudad)))
