// El modulo compartido entra como una dependencia mas
// build.gradle.kts de la app de Android
dependencies {
    implementation(project(":compartido"))
}

// Y como un framework para el proyecto de Xcode
kotlin {
    listOf(iosArm64(), iosSimulatorArm64()).forEach { destino ->
        destino.binaries.framework {
            baseName = "Compartido"
            isStatic = true
        }
    }
}
