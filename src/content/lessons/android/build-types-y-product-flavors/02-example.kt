android {
    buildTypes {
        debug {
            applicationIdSuffix = ".debug"     // convive con la de produccion
            versionNameSuffix = "-dev"
            isMinifyEnabled = false
            buildConfigField("boolean", "REGISTRO_VERBOSO", "true")
        }
        release {
            isMinifyEnabled = true             // R8 elimina codigo no alcanzable
            isShrinkResources = true           // y recursos no referenciados
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro",
            )
            signingConfig = signingConfigs.getByName("publicacion")
            buildConfigField("boolean", "REGISTRO_VERBOSO", "false")
        }
        create("benchmark") {                  // un tercer tipo, propio
            initWith(buildTypes.getByName("release"))
            signingConfig = signingConfigs.getByName("debug")
            isDebuggable = false
            matchingFallbacks += listOf("release")
        }
    }
}
