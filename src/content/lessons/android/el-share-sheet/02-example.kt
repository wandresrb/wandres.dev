// texto: viaja dentro del intent
val texto = Intent(Intent.ACTION_SEND).apply {
    type = "text/plain"
    putExtra(Intent.EXTRA_TEXT, "Lo que quiero compartir")
    putExtra(Intent.EXTRA_TITLE, "Titulo para la previsualizacion")
}
startActivity(Intent.createChooser(texto, null))

// fichero: viaja como referencia, nunca como ruta
val adjunto = Intent(Intent.ACTION_SEND).apply {
    type = "image/jpeg"
    putExtra(Intent.EXTRA_STREAM, uriDeContenido)
    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
}
startActivity(Intent.createChooser(adjunto, null))
