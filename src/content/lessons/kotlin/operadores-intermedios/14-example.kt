// Roto: este flujo no se puede cortar con take
val malo = flow {
    try {
        while (true) emit(leerSensor())
    } catch (e: Exception) {
        registrar(e)          // se traga la senal de aborto y de cancelacion
    }
}
