// Cooperar con la cancelación en trabajo pesado
fun procesar(datos: List<Registro>) = viewModelScope.launch(Dispatchers.Default) {
    val salida = buildList {
        datos.forEach { registro ->
            ensureActive()          // punto de cancelación explícito
            add(transformar(registro))
        }
    }
    withContext(NonCancellable) {   // limpieza que debe completarse igual
        cache.volcar(salida)
    }
}
