class Pantalla {
    // Ambito con dueno explicito: nace y muere con la pantalla
    private val ambito = CoroutineScope(SupervisorJob() + Dispatchers.Main)

    fun alAbrir(id: Id) {
        ambito.launch { mostrar(cargar(id)) }
    }

    fun alCerrar() {
        ambito.cancel()     // aqui muere todo lo que la pantalla puso en marcha
    }
}

// La operacion interna no necesita ambito propio: hereda el de quien la llama
private suspend fun cargar(id: Id): Vista = coroutineScope {
    val datos = async { repo.datos(id) }
    val extra = async { repo.extra(id) }
    Vista(datos.await(), extra.await())
}
