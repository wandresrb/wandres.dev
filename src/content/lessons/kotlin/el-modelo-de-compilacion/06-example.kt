kotlin {
    iosArm64 {
        binaries {
            framework {
                baseName = "Motor"
                isStatic = true          // se funde con la app, sin dylib que firmar
            }
        }
    }
    linuxX64 {
        binaries {
            executable { entryPoint = "com.ejemplo.main" }
            sharedLib { baseName = "motor" }
        }
    }
}
