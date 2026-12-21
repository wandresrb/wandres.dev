// Cambio de API intencionado: se regenera y se versiona el resultado
// ./gradlew apiDump

// Verificacion: forma parte de check y por tanto de la construccion normal
// ./gradlew apiCheck

tasks.named("check") {
    dependsOn(tasks.named("apiCheck"))
}
