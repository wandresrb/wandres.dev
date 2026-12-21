val valores = ContentValues().apply {
    put(MediaStore.Images.Media.DISPLAY_NAME, "recibo.jpg")
    put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg")
    put(MediaStore.Images.Media.RELATIVE_PATH, "Pictures/MiApp")
    put(MediaStore.Images.Media.IS_PENDING, 1)
}

val destino = MediaStore.Images.Media.getContentUri(
    MediaStore.VOLUME_EXTERNAL_PRIMARY,
)
val uri = resolver.insert(destino, valores) ?: return

resolver.openOutputStream(uri)?.use { salida -> mapa.compress(JPEG, 90, salida) }

resolver.update(uri, ContentValues().apply { put(IS_PENDING, 0) }, null, null)
