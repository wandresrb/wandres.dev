val frio: Flow<Int> = flowOf(1, 2, 3)
val caliente: MutableSharedFlow<Int> = MutableSharedFlow()

frio.toList()        // [1, 2, 3]
caliente.toList()    // NO retorna nunca: no hay evento de terminación
caliente.first()     // sí retorna: es un terminal que se conforma con uno
