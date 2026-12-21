kotlin {
    wasmJs {
        binaries.executable()
        browser()
        generateTypeScriptDefinitions()
    }

    sourceSets["wasmJsMain"].dependencies {
        implementation("org.jetbrains.kotlinx:kotlinx-browser:0.3")
    }
}
