android {
    buildTypes {
        release {
            isMinifyEnabled = true          // reduce y ofusca
            isShrinkResources = true        // elimina recursos huerfanos
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro",
            )
        }
    }
}
