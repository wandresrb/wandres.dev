// El nucleo comun no conoce ninguna superficie: la restriccion se declara, no se confia
plugins { alias(libs.plugins.android.library) }

android { namespace = "com.ejemplo.core.data" }

dependencies {
    api(projects.core.model)
    implementation(libs.retrofit)
    implementation(libs.room.runtime)
    // Ninguna dependencia de compose, de wear, de tv ni de car
}
