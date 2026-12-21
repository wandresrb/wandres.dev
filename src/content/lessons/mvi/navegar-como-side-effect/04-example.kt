sealed interface LoginEfecto {
    data class Navegar(val destino: Any) : LoginEfecto
    data class Avisar(val mensaje: String) : LoginEfecto
    data object Volver : LoginEfecto
}

class LoginViewModel(
    private val auth: AuthRepo,
) : ContainerHost<LoginState, LoginEfecto>, ViewModel() {

    override val container = container<LoginState, LoginEfecto>(LoginState())

    fun entrar(usuario: String, clave: String) = intent {
        reduce { state.copy(cargando = true, error = null) }
        when (val r = auth.entrar(usuario, clave)) {
            is Ok -> {
                reduce { state.copy(cargando = false) }
                postSideEffect(LoginEfecto.Navegar(Inicio))
            }
            is Fallo -> {
                reduce { state.copy(cargando = false, error = r.mensaje) }
                postSideEffect(LoginEfecto.Avisar(r.mensaje))
            }
        }
    }
}
