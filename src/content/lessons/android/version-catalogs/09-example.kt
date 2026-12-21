// Forzar una resolucion cuando el conflicto no se puede arreglar aguas arriba
configurations.configureEach {
    resolutionStrategy {
        force(libs.kotlinx.coroutines.core.get().toString())
        failOnVersionConflict()      // en vez de elegir la mas alta en silencio
    }
}
