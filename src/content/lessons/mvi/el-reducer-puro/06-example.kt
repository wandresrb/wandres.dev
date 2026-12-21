val estadoFinal = trazaDeIntents.fold(CarritoState()) { acc, i -> reducir(acc, i) }
