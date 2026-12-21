try {
    pedir()
} catch (e: Exception) {
    currentCoroutineContext().ensureActive()   // relanza si hubo cancelacion
    registrar(e)
    null
}

withContext(NonCancellable) {
    cerrarConexion()   // limpieza garantizada aunque el ambito este cancelado
}
