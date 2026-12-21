dependencies {
    api(projects.core.model)            // los tipos salen en mi superficie publica
    implementation(projects.core.network)  // detalle mio, nadie mas lo recompila
}
