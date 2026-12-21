// build.gradle.kts, escrito dentro del bloque kotlin
jvm()
iosArm64()
iosSimulatorArm64()

sourceSets {
    commonMain.dependencies {
        implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:1.10.2")
    }
    val iosMain by getting          // conjunto intermedio, creado por la plantilla
}
