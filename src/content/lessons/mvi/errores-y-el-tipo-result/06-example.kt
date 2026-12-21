fun refrescar() = intent {
    reduce { state.copy(sincronizando = true) }
    val resultado = repo.refrescar(state.categoria)
    reduce {
        when (resultado) {
            is Resultado.Exito -> state.copy(sincronizando = false, aviso = null)
            is Resultado.Fallo -> state.copy(sincronizando = false, aviso = resultado.error.aAviso())
        }
    }
}
