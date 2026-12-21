suspend fun sincronizar() {
    withContext(Dispatchers.IO) {   // fuera del alcance del planificador
        delay(30_000)               // treinta segundos reales, también en el test
    }
}
