fun incrementar() = intent {
    reduce { state.copy(contador = state.contador + 1) }
}
