// build.gradle.kts del modulo de aplicacion
android {
    defaultConfig {
        applicationId = "com.ejemplo.miapp"   // inmutable de por vida
        versionCode = 412                     // entero estrictamente creciente
        versionName = "3.8.0"                 // cadena para humanos
        targetSdk = 36
        minSdk = 26
    }
    bundle {
        language { enableSplit = true }
        density  { enableSplit = true }
        abi      { enableSplit = true }
    }
}
