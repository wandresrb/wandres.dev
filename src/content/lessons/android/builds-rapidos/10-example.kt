// El modulo de datos expone su API pero no filtra sus dependencias
dependencies {
    api(project(":core:modelo"))          // visible para quien dependa de mi
    implementation(project(":core:red"))  // detalle interno, no se propaga
}
