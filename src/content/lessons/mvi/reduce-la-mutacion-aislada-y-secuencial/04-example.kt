// Incorrecto: captura el estado antes de suspender
fun anadirIncorrecto(item: Item) = intent {
    val actuales = state.items          // fotografia vieja
    val validado = repo.validar(item)   // aqui pueden entrar otras mutaciones
    reduce { state.copy(items = actuales + validado) }  // pisa lo ocurrido
}

// Correcto: la lectura ocurre dentro del reductor
fun anadirCorrecto(item: Item) = intent {
    val validado = repo.validar(item)
    reduce { state.copy(items = state.items + validado) }
}
