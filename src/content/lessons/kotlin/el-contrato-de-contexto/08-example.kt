// Quien recolecta decide su propio contexto, no el flujo
withContext(Dispatchers.Main) {
    datos.collect { pintar(it) }
}
