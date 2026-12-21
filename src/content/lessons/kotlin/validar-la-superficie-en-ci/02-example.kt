// build.gradle.kts de la raiz
plugins {
    id("org.jetbrains.kotlinx.binary-compatibility-validator") version "0.18.1"
}

apiValidation {
    ignoredProjects.addAll(listOf("ejemplos", "banco-de-pruebas"))
    nonPublicMarkers.add("com.ejemplo.ApiInterna")
}
