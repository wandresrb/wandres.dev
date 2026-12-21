fun validarUsuario(usuario: Usuario, reglas: Reglas) {
    fun exigir(condicion: Boolean, campo: String) {
        // 'usuario' y 'reglas' estan capturados: no hay que pasarlos
        if (!condicion) throw ValidacionError(usuario.id, campo)
    }

    exigir(usuario.nombre.length >= reglas.minNombre, "nombre")
    exigir(usuario.email.contains('@'), "email")
    exigir(usuario.edad >= reglas.minEdad, "edad")
}
