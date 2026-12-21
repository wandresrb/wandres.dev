// La firma real, simplificada: una funcion de extension sobre Project que
// recibe una lambda con receptor de tipo ApplicationExtension
fun Project.android(configurar: ApplicationExtension.() -> Unit)

// Por eso dentro del bloque el this implicito es la propia extension,
// y cada linea es una asignacion o una llamada sobre ese receptor
android {
    // this: ApplicationExtension
    compileSdk = 36
    defaultConfig {
        // this: ApplicationDefaultConfig
        minSdk = 26
    }
}
