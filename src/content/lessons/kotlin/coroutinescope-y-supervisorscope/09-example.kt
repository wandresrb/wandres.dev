val manejador = CoroutineExceptionHandler { _, e ->
    registro.error("fallo no tratado", e)
}

val scope = CoroutineScope(SupervisorJob() + Dispatchers.Default + manejador)

scope.launch { puedeFallar() }        // el manejador si actua aqui

suspend fun operacion() = coroutineScope {
    launch(manejador) { puedeFallar() }   // inutil: el fallo sube al padre
}
