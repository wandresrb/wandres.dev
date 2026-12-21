fun perfilCompleto(
    id: String,
    alTerminar: (Perfil) -> Unit,
    alFallar: (Throwable) -> Unit,
) {
    cargarUsuario(id, { usuario ->
        cargarAvatar(usuario.foto, { avatar ->
            alTerminar(Perfil(usuario, avatar))
        }, alFallar)          // hay que reenviarlo, y nadie obliga a hacerlo
    }, alFallar)
}
