fun perfilCompleto(id: String, alTerminar: (Perfil) -> Unit) {
    cargarUsuario(id) { usuario ->
        cargarAvatar(usuario.foto) { avatar ->
            cargarAmigos(usuario.id) { amigos ->
                alTerminar(Perfil(usuario, avatar, amigos))
            }
        }
    }
}
