kotlin {
    js { browser(); binaries.executable() }
    wasmJs { browser(); binaries.executable() }

    sourceSets {
        // Logica pura, compartida por los dos objetivos
        val commonMain by getting
        // La frontera, escrita por separado en cada uno
        val jsMain by getting
        val wasmJsMain by getting
    }
}
