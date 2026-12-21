// Fragil: nada garantiza que la emision haya llegado antes de la asercion
val emitidos = mutableListOf<CarritoState>()
val job = launch { viewModel.state.toList(emitidos) }
viewModel.enviar(CarritoIntent.ReintentoPulsado)
assertEquals(2, emitidos.size)
job.cancel()
