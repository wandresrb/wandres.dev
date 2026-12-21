// Con launch: el fallo estalla donde ocurre, no donde se espera
scope.launch {
    error("boom")            // llega al manejador del ambito
}

// Con async: el fallo espera en el resultado
val d = scope.async { error("boom") }
try {
    d.await()                // aqui, y solo aqui, se relanza
} catch (e: IllegalStateException) {
    manejar(e)
}
