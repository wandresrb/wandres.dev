data class LoginState(
    val cargando: Boolean = false,
    val error: String? = null,
)

fun entrar(usuario: String, clave: String) = intent {
    reduce { state.copy(cargando = true, error = null) }
    when (val r = repo.login(usuario, clave)) {
        is Ok -> reduce { state.copy(cargando = false) }
        is Fallo -> reduce { state.copy(cargando = false, error = r.mensaje) }
    }
}
