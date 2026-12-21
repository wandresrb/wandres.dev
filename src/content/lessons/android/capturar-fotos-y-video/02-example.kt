val valores = ContentValues().apply {
    put(MediaStore.MediaColumns.DISPLAY_NAME, "captura-${System.currentTimeMillis()}.jpg")
    put(MediaStore.MediaColumns.MIME_TYPE, "image/jpeg")
    put(MediaStore.MediaColumns.RELATIVE_PATH, "Pictures/MiApp")
}

val opciones = ImageCapture.OutputFileOptions.Builder(
    contexto.contentResolver,
    MediaStore.Images.Media.EXTERNAL_CONTENT_URI,
    valores,
).setMetadata(ImageCapture.Metadata().apply { isReversedHorizontal = usandoFrontal })
    .build()

captura.takePicture(
    opciones,
    ContextCompat.getMainExecutor(contexto),
    object : ImageCapture.OnImageSavedCallback {
        override fun onImageSaved(resultado: ImageCapture.OutputFileResults) {
            mostrarConfirmacion(resultado.savedUri)
        }

        override fun onError(error: ImageCaptureException) {
            registrarFallo(error)
        }
    },
)
