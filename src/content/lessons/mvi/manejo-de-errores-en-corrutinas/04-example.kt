val manejador = CoroutineExceptionHandler { contexto, error ->
    registro.reportar(error, contexto[CoroutineName]?.name)
}

// Surte efecto: esta en el contexto de la corrutina RAIZ del scope
val scope = CoroutineScope(SupervisorJob() + Dispatchers.Default + manejador)
scope.launch { puedeFallar() }

// No surte efecto: en un hijo, el contexto se ignora para este proposito
scope.launch {
    launch(manejador) { puedeFallar() }   // el fallo lo gestiona el padre
}
