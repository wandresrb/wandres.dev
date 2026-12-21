private fun importar(uri: Uri): File? {
    val destino = File(cacheDir, "importados/${UUID.randomUUID()}")
    destino.parentFile?.mkdirs()

    return runCatching {
        contentResolver.openInputStream(uri)?.use { entrada ->
            destino.outputStream().use { salida ->
                // limite duro antes de empezar, no despues
                entrada.copiarComoMucho(salida, limite = 50L * 1024 * 1024)
            }
        }
        destino
    }.getOrNull()
}
