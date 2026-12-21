val infinito = flow { var n = 0; while (true) emit(n++) }
val primero = infinito.first()   // termina de inmediato, vale 0
