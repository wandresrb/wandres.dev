plugins {
    id("com.google.devtools.ksp")
}

dependencies {
    // antes: kapt("com.ejemplo:procesador:1.0")
    ksp("com.ejemplo:procesador:1.0")
}
