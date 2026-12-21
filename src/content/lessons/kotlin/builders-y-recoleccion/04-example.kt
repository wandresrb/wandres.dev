val temperaturas: Flow<Int> = flow {
    var t = 20
    repeat(5) {
        delay(100)      // se puede suspender: el bloque es suspendido
        emit(t++)       // emit es miembro del receptor implicito
    }
}
