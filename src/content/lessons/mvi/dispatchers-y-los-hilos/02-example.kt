// El dispatcher se elige al lanzar, o se cambia dentro con withContext
viewModelScope.launch {                       // hereda Dispatchers.Main.immediate
    val json = withContext(Dispatchers.IO) {  // salta a un hilo del pool de E/S
        api.descargarCatalogo()               // llamada de red bloqueante
    }
    val ordenado = withContext(Dispatchers.Default) {
        json.items.sortedWith(comparadorCaro) // computo intensivo
    }
    estado.value = ordenado                   // de vuelta en Main, seguro para la UI
}
