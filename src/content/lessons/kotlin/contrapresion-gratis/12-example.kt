lento.map { caro(it) }.buffer().collect { rapido(it) }   // caro se solapa
lento.buffer().map { caro(it) }.collect { rapido(it) }   // caro no se solapa
