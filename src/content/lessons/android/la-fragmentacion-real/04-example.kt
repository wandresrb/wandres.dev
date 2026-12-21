fun contextoDelDispositivo(): Map<String, String> = mapOf(
    "fabricante" to Build.MANUFACTURER,
    "modelo" to Build.MODEL,
    "api" to Build.VERSION.SDK_INT.toString(),
    "compilacion" to Build.FINGERPRINT,
)
