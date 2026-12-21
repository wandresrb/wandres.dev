tasks.named("apiCheck") {
    doFirst {
        logger.lifecycle("Si el cambio de API es intencionado, ejecuta ./gradlew apiDump")
    }
}
