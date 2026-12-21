fun CoroutineScope.lineas(ruta: Path): ReceiveChannel<String> =
    produce(Dispatchers.IO, capacity = 128) {
        Files.newBufferedReader(ruta).use { lector ->
            lector.lineSequence().forEach { send(it) }
        }
    }   // el use cierra el fichero también si nos cancelan
