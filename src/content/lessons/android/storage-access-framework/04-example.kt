val arbol = rememberLauncherForActivityResult(
    ActivityResultContracts.OpenDocumentTree()
) { uri ->
    if (uri == null) return@rememberLauncherForActivityResult

    // sin esto, la concesion muere al terminar la tarea
    contentResolver.takePersistableUriPermission(
        uri,
        Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION,
    )
    guardarEnPreferencias(uri.toString())
}
