fun leerPerfil(usuario: dynamic): String {
    // Nada de esto se comprueba en tiempo de compilacion
    val nombre = usuario.perfil.nombre
    usuario.perfil.marcarVisitado(Date())
    return nombre as String
}
