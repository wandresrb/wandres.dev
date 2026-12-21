val trabajo = scope.launch {
    val recurso = abrir()
    try {
        usar(recurso)
    } finally {
        recurso.cerrarLocal()                 // sincrono: funciona
        withContext(NonCancellable) {
            recurso.avisarAlServidor()        // suspende: necesita el permiso
        }
    }
}
