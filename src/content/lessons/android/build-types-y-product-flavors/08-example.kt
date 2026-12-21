// dependencies acepta configuraciones por variante, generadas por el plugin
dependencies {
    implementation(libs.androidx.core.ktx)          // todas las variantes
    debugImplementation(libs.leakcanary)            // solo el build type debug
    "playImplementation"(libs.play.services.location)  // solo el sabor play
    "devPlayDebugImplementation"(libs.herramienta.diagnostico)
}
