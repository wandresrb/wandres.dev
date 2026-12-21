suspend fun fundir(fuentes: List<ReceiveChannel<Evento>>): ReceiveChannel<Evento> =
    coroutineScope {
        val salida = Channel<Evento>()
        launch {
            coroutineScope {                       // espera a todos los hijos
                fuentes.forEach { fuente ->
                    launch { for (e in fuente) salida.send(e) }
                }
            }
            salida.close()                         // exactamente un cierre
        }
        salida
    }
