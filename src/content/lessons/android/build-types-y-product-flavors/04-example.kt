android {
    flavorDimensions += listOf("entorno", "distribucion")

    productFlavors {
        create("dev") {
            dimension = "entorno"
            applicationIdSuffix = ".dev"
            buildConfigField("String", "URL_API", "\"https://api.dev.ejemplo.com\"")
            resValue("string", "app_name", "Ejemplo Dev")
        }
        create("prod") {
            dimension = "entorno"
            buildConfigField("String", "URL_API", "\"https://api.ejemplo.com\"")
            resValue("string", "app_name", "Ejemplo")
        }
        create("play") {
            dimension = "distribucion"
            // usa los servicios de Google
        }
        create("libre") {
            dimension = "distribucion"
            applicationIdSuffix = ".libre"     // variante sin servicios propietarios
        }
    }
}
