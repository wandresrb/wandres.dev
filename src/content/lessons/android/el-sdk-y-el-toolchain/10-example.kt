android {
    ndkVersion = "27.2.12479018"
    defaultConfig {
        externalNativeBuild { cmake { cppFlags += "-std=c++20" } }
        ndk { abiFilters += listOf("arm64-v8a", "x86_64") }
    }
}
