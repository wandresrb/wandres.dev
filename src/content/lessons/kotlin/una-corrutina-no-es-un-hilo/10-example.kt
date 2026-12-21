suspend fun leerFichero(ruta: String): String =
    cambiarDeContexto(hilosDeEsperaBloqueante) {
        File(ruta).readText()      // bloquea, pero a un hilo que puede permitírselo
    }
