fun buscar(texto: String) = intent {
    val resultado = withTimeoutOrNull(3_000) {
        repo.buscar(texto)                    // si tarda mas de 3 s, se cancela
    }
    reduce {
        if (resultado == null) state.copy(error = "La busqueda tardo demasiado")
        else state.copy(items = resultado, error = null)
    }
}
