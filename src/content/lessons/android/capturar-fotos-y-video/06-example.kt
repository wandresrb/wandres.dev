val grabador = Recorder.Builder()
    .setQualitySelector(
        QualitySelector.from(Quality.FHD, FallbackStrategy.lowerQualityOrHigherThan(Quality.SD)),
    )
    .build()

val videoCapture = VideoCapture.withOutput(grabador)
