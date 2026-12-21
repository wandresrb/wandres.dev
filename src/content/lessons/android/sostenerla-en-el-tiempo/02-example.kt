// Tres cifras, tres significados y una sola de ellas es una promesa de comportamiento.
android {
    compileSdk = 36   // contra que API compilo: siempre la mas reciente estable
    defaultConfig {
        minSdk = 24     // a quien excluyo: decision de negocio con datos de campo
        targetSdk = 35  // que reglas acepto: la unica sujeta a calendario obligatorio
    }
}
