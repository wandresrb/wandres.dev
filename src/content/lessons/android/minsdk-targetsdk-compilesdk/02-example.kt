android {
    compileSdk = 37          // veo toda la API de Android 17 al compilar
    defaultConfig {
        minSdk = 26          // el suelo: no instalo por debajo de Android 8
        targetSdk = 36       // acepto los comportamientos de Android 16
    }
    compileOptions {
        isCoreLibraryDesugaringEnabled = true
    }
}
