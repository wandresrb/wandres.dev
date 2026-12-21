val fichero = File(context.cacheDir, "para_compartir/informe.pdf")
val uri = FileProvider.getUriForFile(
    context,
    "${context.packageName}.fileprovider",
    fichero,
)
