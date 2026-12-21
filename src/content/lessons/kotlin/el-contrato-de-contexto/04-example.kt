val bien = flow { emit(leerFichero()) }   // se ejecutara en IO
    .map { parsear(it) }                   // esto tambien
    .flowOn(Dispatchers.IO)                // afecta a todo lo de arriba
    .map { presentar(it) }                 // esto ya no: va en el contexto del recolector
