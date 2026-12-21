// build.gradle.kts del modulo de aplicacion
android {
    signingConfigs {
        create("subida") {
            storeFile = file(providers.gradleProperty("RUTA_KEYSTORE").get())
            storePassword = providers.gradleProperty("PASS_KEYSTORE").get()
            keyAlias = providers.gradleProperty("ALIAS_CLAVE").get()
            keyPassword = providers.gradleProperty("PASS_CLAVE").get()

            enableV1Signing = false
            enableV2Signing = true
            enableV3Signing = true
        }
    }
    buildTypes {
        release {
            signingConfig = signingConfigs.getByName("subida")
            isMinifyEnabled = true
        }
    }
}
