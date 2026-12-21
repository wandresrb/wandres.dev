// Definición de la marca
annotation class AbiertoParaPruebas

// build.gradle.kts
plugins { kotlin("plugin.allopen") version "2.2.0" }
allOpen { annotation("com.ejemplo.AbiertoParaPruebas") }
