val trabajo = launch {
    val fichero = abrirFichero()
    try {
        while (isActive) {
            fichero.escribir(siguienteBloque())
            delay(50)
        }
    } finally {
        fichero.cerrar()                       // limpieza no suspendible: correcta
        withContext(NonCancellable) {
            repo.registrarInterrupcion()       // limpieza que suspende: necesita esto
        }
    }
}
