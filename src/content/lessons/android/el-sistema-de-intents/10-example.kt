val envio = Intent(Intent.ACTION_SEND).apply {
    type = "text/plain"
    putExtra(Intent.EXTRA_TEXT, enlaceDelArticulo)
}

try {
    // el selector se muestra siempre, aunque exista preferencia guardada
    startActivity(Intent.createChooser(envio, null))
} catch (e: ActivityNotFoundException) {
    mostrarMensajeDeCapacidadAusente()
}
