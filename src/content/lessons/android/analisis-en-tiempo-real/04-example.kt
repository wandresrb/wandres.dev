private val escaner = BarcodeScanning.getClient(
    BarcodeScannerOptions.Builder()
        .setBarcodeFormats(Barcode.FORMAT_QR_CODE, Barcode.FORMAT_EAN_13)
        .build(),
)

@OptIn(ExperimentalGetImage::class)
private fun procesar(proxy: ImageProxy) {
    val medio = proxy.image ?: run { proxy.close(); return }
    val entrada = InputImage.fromMediaImage(medio, proxy.imageInfo.rotationDegrees)

    escaner.process(entrada)
        .addOnSuccessListener { codigos -> codigos.firstOrNull()?.let { publicar(it) } }
        .addOnFailureListener { error -> registrar(error) }
        .addOnCompleteListener { proxy.close() }
}
