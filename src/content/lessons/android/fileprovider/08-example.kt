// via habitual: la bandera acompana al intent
val intent = Intent(Intent.ACTION_VIEW).apply {
    setDataAndType(uri, "application/pdf")
    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
}

// via explicita: destinatario conocido, revocacion bajo tu control
context.grantUriPermission(paqueteDestino, uri, Intent.FLAG_GRANT_READ_URI_PERMISSION)
// mas tarde, cuando el contenido deja de ser valido
context.revokeUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION)
