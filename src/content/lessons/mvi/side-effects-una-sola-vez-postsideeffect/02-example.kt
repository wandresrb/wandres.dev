sealed interface LoginSideEffect {
    data object NavegarAHome : LoginSideEffect
    data class MostrarError(val mensaje: String) : LoginSideEffect
}

fun entrar(usuario: String, clave: String) = intent {
    reduce { state.copy(cargando = true) }
    val resultado = repo.login(usuario, clave)
    reduce { state.copy(cargando = false) }
    when (resultado) {
        is Ok -> postSideEffect(LoginSideEffect.NavegarAHome)
        is Error -> postSideEffect(LoginSideEffect.MostrarError(resultado.mensaje))
    }
}
