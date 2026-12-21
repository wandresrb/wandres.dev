private fun matrizDeSalida(proxy: ImageProxy, frontal: Boolean): Matrix =
    Matrix().apply {
        postRotate(proxy.imageInfo.rotationDegrees.toFloat())
        if (frontal) postScale(-1f, 1f)
    }
