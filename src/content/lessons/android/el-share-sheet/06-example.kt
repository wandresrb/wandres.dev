val conVistaPrevia = Intent(Intent.ACTION_SEND).apply {
    type = "text/plain"
    putExtra(Intent.EXTRA_TEXT, enlace)
    putExtra(Intent.EXTRA_TITLE, "Informe trimestral")
    // la miniatura de la previsualizacion viaja en el clip
    clipData = ClipData.newUri(contentResolver, "miniatura", uriMiniatura)
    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
}
