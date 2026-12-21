// Frágil: cualquier campo nuevo rompe todos los tests
expectState(ListaState(cargando = true, items = emptyList(), error = null))

// Robusto: describe solo el cambio respecto del estado anterior
expectState { copy(cargando = true) }
