fun escribir(termino: String) = intent {
    reduce { state.copy(termino = termino) }
    delay(300)                                  // antirrebote
    if (state.termino != termino) return@intent // llego una pulsacion mas nueva
    val resultados = repo.buscar(termino)
    if (state.termino != termino) return@intent // llego mientras esperabamos
    reduce { state.copy(items = resultados) }
}
