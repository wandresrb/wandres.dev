private val abrirDocumento = registerForActivityResult(
    ActivityResultContracts.OpenDocument(),
) { uri ->
    uri?.let {
        contentResolver.takePersistableUriPermission(
            it,
            Intent.FLAG_GRANT_READ_URI_PERMISSION or
                Intent.FLAG_GRANT_WRITE_URI_PERMISSION,
        )
        recordarUltimoDocumento(it)
    }
}
