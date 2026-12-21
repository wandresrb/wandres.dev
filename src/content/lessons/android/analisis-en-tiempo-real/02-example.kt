val analisis = ImageAnalysis.Builder()
    .setBackpressureStrategy(ImageAnalysis.STRATEGY_KEEP_ONLY_LATEST)
    .setOutputImageFormat(ImageAnalysis.OUTPUT_IMAGE_FORMAT_YUV_420_888)
    .build()

analisis.setAnalyzer(Executors.newSingleThreadExecutor()) { proxy ->
    procesar(proxy)
}
