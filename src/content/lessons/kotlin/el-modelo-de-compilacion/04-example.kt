kotlin {
    macosArm64()          // arm64-apple-macos
    linuxX64()            // x86_64-unknown-linux-gnu
    mingwX64()            // x86_64-pc-windows-gnu

    targets.withType<org.jetbrains.kotlin.gradle.plugin.mpp.KotlinNativeTarget> {
        compilations.configureEach {
            compilerOptions.configure {
                // util para ver donde se va el tiempo del backend
                freeCompilerArgs.add("-Xverbose-phases=Codegen")
            }
        }
    }
}
